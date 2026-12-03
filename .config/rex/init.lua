rex.bind("cmd+h", "pane.focus", { direction = "left" })
rex.bind("cmd+j", "pane.focus", { direction = "down" })
rex.bind("cmd+k", "pane.focus", { direction = "up" })
rex.bind("cmd+l", "pane.focus", { direction = "right" })

rex.unbind("alt+cmd+[", "client.navigate.back")
rex.unbind("alt+cmd+]", "client.navigate.forward")
rex.bind("cmd+[", "client.navigate.back")
rex.bind("cmd+]", "client.navigate.forward")

rex.bind("cmd+d", "pane.split", { direction = "right" })
rex.bind("cmd+shift+d", "pane.split", { direction = "down" })

rex.unbind("cmd+-", "client.font.decrease")
rex.unbind("cmd+=", "client.font.increase")
rex.unbind("cmd+shift+=", "client.font.increase")
rex.bind("cmd+-", "pane.minimize_floating")
rex.bind("cmd+=", "pane.zoom")
rex.bind("cmd+shift+=", "pane.zoom")
rex.bind("cmd+shift+enter", "pane.float")

rex.bind("cmd+r", "client.config.reload")
rex.bind("cmd+shift+space", "client.palette.toggle")
rex.unbind("cmd+p", "pane.go_to")
rex.bind("cmd+o", "pane.go_to")
rex.bind("cmd+p", "client.pane_header.reveal")
rex.unbind("cmd+/", "client.sidebar.toggle")
rex.bind("cmd+`", "client.sidebar.toggle")

rex.action{
	name = "rename_menu",
	title = "Rename…",
	run = function(ctx)
		local target = rex.ui.pick{
			title = "Rename…",
			items = { "Rename Session", "Rename Tab", "Rename Pane" },
		}
		if target == nil then return end

		local args = { session_id = assert(ctx.session_id, "No active session") }
		local method = "session.set_label"
		if target == "Rename Pane" then
			method = "session.set_block_label"
			args.block_id = assert(ctx.block_id, "No focused pane")
		elseif target == "Rename Tab" then
			method = "session.set_window_label"
			if ctx.block_id then
				local pane = assert(rex.session.describe_block{ block_id = ctx.block_id })
				args.window_id = assert(pane.block.window_id, "No active tab")
			else
				local view = assert(rex.session.view{})
				args.window_id = assert(view.active_window_id, "No active tab")
			end
		end

		local label = rex.ui.input{ title = target, placeholder = "New name", confirm = "Rename" }
		if label == nil then return end

		args.label = label
		assert(rex.call(method, args))
	end,
}

rex.bind("alt+r", "rename_menu")

rex.action{
	name = "setup",
	title = "Set Up Main Session",
	run = function(ctx, args)
		-- Apply these preferences on each Rex client after sync.
		local settings = {
			{ "interface.appearance.scheme", "dark" },
			{ "interface.toolbar.layout", "left" },
			{ "interface.toolbar.auto_hide_toolbar", "hidden" },
			{ "interface.tab_behavior.fill", true },
			{ "interface.tabs.color", "never" },
			{ "interface.tabs.count", 1 },
			{ "interface.panes.density", "comfortable" },
			{ "interface.panes.headers", "hidden" },
			{ "interface.active_panes.fade", "both" },
			{ "interface.keyboard_trackpad.use_gestures", false },
			{ "interface.animation.style", "snappy" },
			{ "interface.app_icon.selection", "shell" },
			{ "interface.app_icon.show_app_icon", "dock_only" },

			{ "themes.light.palette", "merino-light" },
			{ "themes.dark.palette", "merino-dark" },

			{ "terminal.typography.font", "FiraCode Nerd Font Mono" },
			{ "terminal.typography.size", 14 },
			{ "terminal.advanced_fonts.ligatures", false },
			{ "terminal.advanced_fonts.smoothing", true },
			{ "terminal.colors.contrast", true },
			{ "terminal.cursor.style", "block" },

			{ "remote_hosts.ssh.agent", "system" },

			{ "developer.mode.enabled", true },
			{ "developer.experimental.new_quick_switcher", true },
			{ "developer.experimental.quick_terminal", true },
		}

		for _, setting in ipairs(settings) do
			rex.client.queue("client.setting." .. setting[1], {
				value = setting[2],
			})
		end

		-- Preserve all names if main already exists.
		local result = assert(rex.call("session.list"))
		local sessions = result.sessions or {}

		for _, session in ipairs(sessions) do
			if session.label == "main" then
				return
			end
		end

		-- Select the first session and its first tab.
		local first = sessions[1]
		if first == nil then return end

		local view = assert(rex.session.view{
			session_id = first.session_id,
		})
		local tab = (view.windows or {})[1]
		if tab == nil then return end

		-- Name the tab before the session so a failure permits a retry.
		assert(rex.session.set_window_label{
			session_id = first.session_id,
			window_id = tab.window_id,
			label = "herdr",
		})

		assert(rex.session.set_label{
			session_id = first.session_id,
			label = "main",
		})
	end,
}

rex.bind("cmd+u", "setup")

rex.bind("cmd+shift+b", function()
	rex.block.call("com.superlogical.terminal", "write", {
		data = "fsb\r",
	})
	return true
end)

rex.bind("cmd+shift+c", function()
	rex.block.call("com.superlogical.terminal", "write", {
		data = "pwd | pbcopy\r",
	})
	return true
end)

rex.bind("cmd+shift+o", function(ctx)
	local block_id = assert(ctx.block_id, "No focused pane")
	local process = assert(rex.block.call(
		"com.superlogical.terminal", "process", {
			block_id = block_id,
		}
	))
	local cwd = process.foreground and process.foreground.cwd
	assert(cwd, "No directory available")

	local result = assert(rex.exec({ "/opt/homebrew/bin/code", cwd }))
	assert(result.ok, result.stderr)
	return true
end)

rex.bind("cmd+shift+r", function(ctx)
	local block_id = assert(ctx.block_id, "No focused pane")
	local process = assert(rex.block.call(
		"com.superlogical.terminal", "process", {
			block_id = block_id,
		}
	))
	local cwd = process.foreground and process.foreground.cwd
	assert(cwd, "No directory available")

	local result = assert(rex.exec({ "/bin/zsh", "-i", "-c", "repo" }, { cwd = cwd }))
	assert(result.ok, result.stderr)
	return true
end)

-- The global Option+Q shortcut is set in Rex Settings > Interface > Quick Terminal.
rex.bind("alt+q", "client.quick_terminal.toggle")

-- Open a floating shell in the focused pane's current directory.
rex.bind("cmd+shift+t", function(ctx)
	local block_id = assert(ctx.block_id, "No focused pane")
	local process = assert(rex.block.call(
		"com.superlogical.terminal", "process", {
			block_id = block_id,
		}
	))
	local cwd = process.foreground and process.foreground.cwd
	assert(cwd, "No directory available")

	local pane = assert(rex.session.describe_block{
		block_id = block_id,
	})

	assert(rex.session.new_layer{
		window_id = assert(pane.block.window_id),
		bounds = { 0.1, 0.1, 0.8, 0.8 },
		focus = true,
		layout = rex.layout.block{
			flavor = "com.superlogical.terminal.shell",
			options = { cwd = cwd },
		},
	})
	return true
end)

rex.bind("ctrl+d", "pane.send_key", { key = "ctrl+d" })
rex.bind("ctrl+shift+d", "pane.send_key", { key = "ctrl+shift+d" })
