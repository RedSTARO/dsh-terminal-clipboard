window.__ModuleLoader__.load({
  id: '@local/dsh-terminal-clipboard',
  factory() {
    const inputSelector = '[data-sidebar-terminal] .xterm textarea.xterm-helper-textarea';

    function readSelection(terminal) {
      // xterm draws its selection itself. Ask its existing copy handler for exact
      // text (including soft wraps and scrollback), without reading the clipboard.
      const data = new DataTransfer();
      const probe = new ClipboardEvent('copy', { cancelable: true, clipboardData: data });
      terminal.dispatchEvent(probe);
      return data.types.includes('text/plain') ? data.getData('text/plain') : null;
    }

    function installShortcuts() {
      let copyInput = null;
      let active = true;

      function copy(text, input, terminal) {
        const fallback = () => {
          if (!active) return;
          // Do not copy a different selection if the clipboard request was delayed.
          if (document.hasFocus() && document.activeElement === input && terminal.contains(input)
            && readSelection(terminal) === text && document.execCommand('copy')) return;
          console.warn('Terminal clipboard: could not copy the selection.');
        };
        // The fallback also supports Windows browsers on non-secure HTTP origins.
        if (navigator.clipboard?.writeText) void navigator.clipboard.writeText(text).catch(fallback);
        else fallback();
      }

      function onKeyDown(event) {
        if (!event.isTrusted || event.defaultPrevented || event.isComposing || event.keyCode === 229
          || !event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return;
        const key = event.key.toLowerCase();
        if (key !== 'c' && key !== 'v') return;
        const input = event.target;
        if (input !== document.activeElement || !(input instanceof HTMLTextAreaElement)
          || !input.matches(inputSelector)) return;

        if (key === 'v') {
          // Do not let xterm send Ctrl+V as a control character. Keep Chromium's
          // default action so the real paste event reaches xterm instead.
          event.stopImmediatePropagation();
          if (event.repeat) event.preventDefault();
          return;
        }

        if (event.repeat) {
          // A selection may disappear during a key hold. Do not turn a copy into
          // an interrupt halfway through that press.
          if (copyInput !== input) return;
          event.stopImmediatePropagation();
          event.preventDefault();
          return;
        }

        copyInput = null;
        const terminal = input.closest('.xterm');
        const text = readSelection(terminal);
        if (text === null) return; // No selection: keep the shell's Ctrl+C interrupt.
        copyInput = input;
        event.stopImmediatePropagation();
        event.preventDefault();
        copy(text, input, terminal);
      }

      function resetCopy() { copyInput = null; }
      function onKeyUp(event) {
        if (event.key === 'Control' || event.key.toLowerCase() === 'c') resetCopy();
      }

      window.addEventListener('keydown', onKeyDown, true);
      window.addEventListener('keyup', onKeyUp, true);
      window.addEventListener('blur', resetCopy);
      return () => {
        active = false;
        resetCopy();
        window.removeEventListener('keydown', onKeyDown, true);
        window.removeEventListener('keyup', onKeyUp, true);
        window.removeEventListener('blur', resetCopy);
      };
    }

    return {
      apply(ctx) {
        const platform = document.documentElement.dataset.platform ?? navigator.platform;
        if (/^win/i.test(platform)) ctx.effect(installShortcuts, 'terminal clipboard shortcuts');
      },
    };
  },
});
