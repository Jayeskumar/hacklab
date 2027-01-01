import test from 'node:test';
import assert from 'node:assert/strict';
import { rooms, paths } from '../rooms.js';
import { newShell } from '../terminal.js';

test('every room appears exactly once across the paths', () => {
  const ids = rooms.map((r) => r.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(paths.flatMap((p) => p.rooms).sort(), ids.sort());
});
test('every exercise has a reachable answer and guided feedback', () => {
  for (const room of rooms) {
    assert.ok(room.xp > 0 && room.minutes > 0);
    assert.ok(room.data || room.id === 'linux');
    assert.equal(room.tasks.length, 3);
    for (const t of room.tasks) {
      for (const value of [t.title, t.lesson, t.question, t.answer, t.hint, t.why])
        assert.ok(value?.trim());
      if (t.options) {
        assert.equal(t.options.filter((o) => o === t.answer).length, 1);
        assert.equal(new Set(t.options).size, t.options.length);
      } else assert.ok(t.answer.length <= 120);
    }
  }
});
test('the shell walkthrough provides all three Linux answers', () => {
  const shell = newShell();
  const [dir, folder, flag] = rooms.find((r) => r.id === 'linux').tasks.map((t) => t.answer);
  assert.equal(shell.run('pwd'), dir);
  assert.ok(shell.run('cat briefing.txt').includes(folder));
  shell.run('cd ' + folder);
  assert.doesNotMatch(shell.run('ls'), /\.flag/);
  assert.match(shell.run('ls -a'), /\.flag/);
  assert.equal(shell.run('cat .flag'), flag);
  shell.run('cd ~');
  assert.equal(shell.run('cat evidence/.flag'), flag);
  assert.equal(shell.run('pwd'), dir);
});
test('commands outside the simulator are inert', () => {
  const shell = newShell();
  assert.match(shell.run('echo hello'), /Unknown command/);
  assert.match(shell.run('cat /etc/hosts'), /File not found/);
  shell.run('cd ../../../../');
  assert.equal(shell.run('pwd'), '/');
  assert.equal(shell.run('ls'), 'home/');
});
