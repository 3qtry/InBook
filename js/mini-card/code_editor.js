(function() {
    'use strict';

    let pyodideReady = false;
    let pyodide = null;

    function loadPyodideScript() {
        return new Promise((resolve, reject) => {
            if (window.loadPyodide) {
                resolve();
                return;
            }
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/pyodide/v0.24.1/full/pyodide.js';
            script.onload = () => resolve();
            script.onerror = () => reject(new Error('Не удалось загрузить Pyodide скрипт'));
            document.head.appendChild(script);
        });
    }

    async function loadPyodide() {
        if (pyodideReady) return;
        const statusEl = document.getElementById('editorStatus');
        if (statusEl) statusEl.textContent = 'Загрузка Python...';

        try {
            await loadPyodideScript();
            pyodide = await window.loadPyodide({
                indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.24.1/full/'
            });
            pyodideReady = true;
            if (statusEl) statusEl.textContent = 'Python загружен';
        } catch (err) {
            console.error('Ошибка загрузки Pyodide:', err);
            if (statusEl) statusEl.textContent = 'Ошибка загрузки Python';
        }
    }

    async function runPythonCode(code) {
        const outputEl = document.getElementById('codeOutput');
        const statusEl = document.getElementById('editorStatus');

        if (!pyodideReady) {
            if (outputEl) outputEl.textContent = 'Python ещё загружается. Попробуйте через секунду.';
            return;
        }

        if (statusEl) statusEl.textContent = 'Выполнение...';
        if (outputEl) outputEl.textContent = '';

        pyodide.setStdout({
            batched: (text) => {
                if (outputEl) outputEl.textContent += `${text}\n`;
            }
        });
        pyodide.setStderr({
            batched: (text) => {
                if (outputEl) outputEl.textContent += `${text}\n`;
            }
        });

        try {
            await pyodide.runPythonAsync(code);
            if (statusEl) statusEl.textContent = 'Выполнено';
        } catch (err) {
            if (outputEl) outputEl.textContent += `\n${err.message}`;
            if (statusEl) statusEl.textContent = 'Ошибка';
        }
    }

    function initCodeEditor() {
        const runBtn = document.getElementById('runCodeBtn');
        const copyBtn = document.getElementById('copyCodeBtn');
        const clearBtn = document.getElementById('clearCodeBtn');
        const codeInput = document.getElementById('codeInput');
        const lineNumbers = document.getElementById('lineNumbers');
        if (!runBtn || !codeInput || !lineNumbers) return;

        function updateLineNumbers() {
            const lines = codeInput.value.split('\n').length;
            let numbers = '';
            for (let i = 1; i <= lines; i++) {
                numbers += `${i}\n`;
            }
            lineNumbers.textContent = numbers;
        }

        codeInput.addEventListener('scroll', () => {
            lineNumbers.scrollTop = codeInput.scrollTop;
        });

        codeInput.addEventListener('input', updateLineNumbers);

        if (typeof ResizeObserver !== 'undefined') {
            const resizeObserver = new ResizeObserver(() => {
                updateLineNumbers();
            });
            resizeObserver.observe(codeInput);
        }

        updateLineNumbers();
        loadPyodide();

        runBtn.addEventListener('click', () => {
            runPythonCode(codeInput.value);
        });

        if (copyBtn) {
            copyBtn.addEventListener('click', async () => {
                try {
                    await navigator.clipboard.writeText(codeInput.value);
                    window.showNotification('Код скопирован!', 'success');
                } catch (err) {
                    console.error('Ошибка копирования:', err);
                    window.showNotification('Не удалось скопировать код.', 'error');
                }
            });
        }

        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                codeInput.value = '';
                updateLineNumbers();
                codeInput.focus();
            });
        }

        codeInput.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'Enter') {
                e.preventDefault();
                runBtn.click();
            }
        });

        const deleteBtn = document.getElementById('deleteEditorBtn');
        if (deleteBtn) {
            deleteBtn.addEventListener('click', () => {
                const wrapper = deleteBtn.closest('.code-editor-wrapper');
                if (wrapper) {
                    wrapper.remove();
                }
            });
        }
    }

    window.initCodeEditor = initCodeEditor;
})();
