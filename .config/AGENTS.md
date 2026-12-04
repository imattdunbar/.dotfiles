# Dotfiles

The [dotfiles repository](https://github.com/imattdunbar/.dotfiles) syncs selected files across machines. Its Git directory is `~/.dotfiles`, and its work tree is `$HOME`. Edit files in place under `$HOME`. Use `dotfiles` for Git operations on these files. Plain `git` in `~/.config` does not find this repository.

## Commands

`~/.config/zsh/aliases.zsh` defines `dotfiles`, `dfs` (`dotfiles status`), `dfdt` (`dotfiles difftool`), and `dotfiles-repo` (opens GitHub).

If the shell does not load aliases, start the Git command with:

```sh
git -C "$HOME" --git-dir="$HOME/.dotfiles" --work-tree="$HOME"
```

Use paths relative to `$HOME` with this command. Run the alias from `$HOME` to use the same paths.

## Requests

- **“Change this in my dotfiles”**: Edit the live config. Use `dotfiles ls-files -- <path>` to confirm that Git tracks it. If Git does not track it, say so and leave it unstaged unless I ask to add it.
- **“Add this config to my dotfiles”**: Inspect the requested files. Stage only the intended files with `dotfiles add -- <path>`. Exclude secrets, caches, and machine-specific state.
- `dotfiles status` hides untracked files by default. To see them for a specific path, use `dotfiles status --untracked-files=all -- <path>`.
- Do not stage all of `$HOME`. Commit, pull, or push only if I ask.
- Avoid `dotfiles-update` (commits tracked changes and pushes), `dotfiles-reset` (hard reset), and `dotfiles-squash` (rewrites history) unless I request those effects.
