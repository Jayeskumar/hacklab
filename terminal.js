// A closed, read-only in-memory exercise. Commands never reach a host shell.
const home = '/home/analyst';
const files = new Map([
  ['/', null],
  ['/home', null],
  [home, null],
  [home + '/briefing.txt', 'Case 01: Check the evidence directory for a hidden flag.'],
  [home + '/evidence', null],
  [home + '/evidence/note.txt', 'Hint: try a listing that includes dot files.'],
  [home + '/evidence/.flag', 'LAB{dot_files}'],
]);
export function newShell() {
  let cwd = home;
  function resolve(path) {
    const parts = path.replace(/^~(?=\/|$)/, home);
    const result = parts.startsWith('/') ? [] : cwd.split('/').filter(Boolean);
    for (const part of parts.split('/')) {
      if (part === '..') result.pop();
      else if (part && part !== '.') result.push(part);
    }
    return '/' + result.join('/');
  }
  return {
    get prompt() {
      return 'analyst:' + cwd.replace(home, '~') + '$ ';
    },
    run(input) {
      const [command, ...args] = input.trim().split(/\s+/);
      const path = resolve(args[0] || '');
      switch (command) {
        case '':
          return '';
        case 'help':
          return 'pwd · ls [-a] [folder] · cd [folder] · cat <file> · whoami · clear';
        case 'whoami':
          return 'analyst';
        case 'pwd':
          return cwd;
        case 'cd':
          if (!args.length) cwd = home;
          else if (files.get(path) === null) cwd = path;
          else return 'Directory not found. Try ls or cd ~ to return home.';
          return '';
        case 'ls': {
          const dir = resolve(args.find((arg) => !arg.startsWith('-')) || '');
          if (!files.has(dir)) return 'Path not found.';
          if (files.get(dir) !== null) return dir.split('/').pop();
          const all = args.some((arg) => arg.startsWith('-') && arg.includes('a'));
          const prefix = dir === '/' ? '/' : dir + '/';
          return [...files.keys()]
            .filter((p) => p.startsWith(prefix) && p !== prefix)
            .map((p) => p.slice(prefix.length))
            .filter((n) => !n.includes('/') && (all || !n.startsWith('.')))
            .map((n) => n + (files.get(prefix + n) === null ? '/' : ''))
            .join('   ');
        }
        case 'cat':
          if (!args.length) return 'Usage: cat <file>';
          if (!files.has(path)) return 'File not found. Try ls -a.';
          return files.get(path) ?? 'That is a directory. Use cd to open it.';
        default:
          return 'Unknown command. Type help to see available commands.';
      }
    },
  };
}
