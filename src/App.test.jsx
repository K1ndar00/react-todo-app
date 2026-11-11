import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

// addTodoはDate.now()をidに使っているため、同じミリ秒内に連続追加するとidが重複する。
// テストで複数件を続けて追加する箇所だけ、少し待ってミリ秒をずらす。
function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

beforeEach(() => {
  localStorage.clear();
});

describe('初期表示', () => {
  it('タイトルと空のリストが表示される', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Hello, React ToDo App!' })).toBeInTheDocument();
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  });
});

describe('タスクの追加', () => {
  it('入力してボタンを押すとリストに追加され、入力欄が空に戻る', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText('新しいタスク'), '牛乳を買う');
    await user.click(screen.getByRole('button', { name: '追加' }));

    expect(screen.getByText('牛乳を買う')).toBeInTheDocument();
    expect(screen.getByLabelText('新しいタスク')).toHaveValue('');
  });

  it('タグを選んで追加すると、そのタグが設定される', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText('新しいタスク'), '論文を読む');
    await user.selectOptions(screen.getByLabelText('新しいタスクのタグ'), 'study');
    await user.click(screen.getByRole('button', { name: '追加' }));

    expect(screen.getByLabelText('タグ変更: 論文を読む')).toHaveValue('study');
  });
});

describe('完了・削除', () => {
  it('チェックボックスを押すと完了状態になり、取り消し線になる', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText('新しいタスク'), '洗濯する');
    await user.click(screen.getByRole('button', { name: '追加' }));

    const checkbox = screen.getByLabelText('完了: 洗濯する');
    expect(checkbox).not.toBeChecked();

    await user.click(checkbox);
    expect(checkbox).toBeChecked();
    expect(screen.getByText('洗濯する')).toHaveStyle({ textDecoration: 'line-through' });
  });

  it('削除ボタンを押すとリストから消える', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText('新しいタスク'), '不要なタスク');
    await user.click(screen.getByRole('button', { name: '追加' }));
    expect(screen.getByText('不要なタスク')).toBeInTheDocument();

    await user.click(screen.getByLabelText('削除: 不要なタスク'));
    expect(screen.queryByText('不要なタスク')).not.toBeInTheDocument();
  });
});

describe('フィルター', () => {
  async function addTodo(user, text, tag) {
    await user.type(screen.getByLabelText('新しいタスク'), text);
    if (tag) {
      await user.selectOptions(screen.getByLabelText('新しいタスクのタグ'), tag);
    }
    await user.click(screen.getByRole('button', { name: '追加' }));
    await wait(2);
  }

  it('状態フィルター(未完了/完了済み)で絞り込める', async () => {
    const user = userEvent.setup();
    render(<App />);
    await addTodo(user, 'タスクA');
    await addTodo(user, 'タスクB');
    await user.click(screen.getByLabelText('完了: タスクB'));

    await user.selectOptions(screen.getByLabelText('状態フィルター'), 'active');
    expect(screen.getByText('タスクA')).toBeInTheDocument();
    expect(screen.queryByText('タスクB')).not.toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('状態フィルター'), 'completed');
    expect(screen.queryByText('タスクA')).not.toBeInTheDocument();
    expect(screen.getByText('タスクB')).toBeInTheDocument();
  });

  it('タグフィルターで絞り込める', async () => {
    const user = userEvent.setup();
    render(<App />);
    await addTodo(user, '仕事タスク', 'work');
    await addTodo(user, '勉強タスク', 'study');

    await user.selectOptions(screen.getByLabelText('タグフィルター'), 'study');
    expect(screen.queryByText('仕事タスク')).not.toBeInTheDocument();
    expect(screen.getByText('勉強タスク')).toBeInTheDocument();
  });
});

describe('メモ機能', () => {
  it('メモを書いて保存すると、再度開いたときに内容が残っている', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText('新しいタスク'), '買い物リスト');
    await user.click(screen.getByRole('button', { name: '追加' }));

    await user.click(screen.getByLabelText('メモ: 買い物リスト'));
    expect(screen.getByRole('heading', { name: '買い物リスト' })).toBeInTheDocument();

    await user.type(screen.getByLabelText('メモ内容'), '牛乳、卵、パン');
    await user.click(screen.getByRole('button', { name: '保存' }));
    expect(screen.getByText('買い物リスト')).toBeInTheDocument();

    await user.click(screen.getByLabelText('メモ: 買い物リスト'));
    expect(screen.getByLabelText('メモ内容')).toHaveValue('牛乳、卵、パン');
  });

  it('戻るボタンで保存せずに一覧へ戻れる', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText('新しいタスク'), 'メモ無しタスク');
    await user.click(screen.getByRole('button', { name: '追加' }));

    await user.click(screen.getByLabelText('メモ: メモ無しタスク'));
    await user.type(screen.getByLabelText('メモ内容'), '保存しない内容');
    await user.click(screen.getByRole('button', { name: '戻る' }));
    expect(screen.getByText('メモ無しタスク')).toBeInTheDocument();

    await user.click(screen.getByLabelText('メモ: メモ無しタスク'));
    expect(screen.getByLabelText('メモ内容')).toHaveValue('');
  });
});

describe('localStorageへの永続化', () => {
  it('タスクを追加するとlocalStorageに保存される', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText('新しいタスク'), '永続化テスト');
    await user.click(screen.getByRole('button', { name: '追加' }));

    const saved = JSON.parse(localStorage.getItem('todos'));
    expect(saved).toHaveLength(1);
    expect(saved[0].text).toBe('永続化テスト');
  });

  it('再マウント時にlocalStorageから復元される', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    await user.type(screen.getByLabelText('新しいタスク'), '復元テスト');
    await user.click(screen.getByRole('button', { name: '追加' }));
    unmount();

    render(<App />);
    expect(screen.getByText('復元テスト')).toBeInTheDocument();
  });
});
