// code_editor.js
(function() {
    let pyodideReady = false;
    let pyodide = null;

    // Подключаем скрипт Pyodide, если он ещё не загружен
    async function loadPyodideScript() {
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
            await loadPyodideScript(); // убедимся, что скрипт подключен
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
            outputEl.textContent = 'Python ещё загружается. Попробуйте через секунду.';
            return;
        }

        statusEl.textContent = 'Выполнение...';
        outputEl.textContent = '';

        // Перенаправляем вывод Python в наш элемент
        pyodide.setStdout({ batched: (text) => { outputEl.textContent += text + '\n'; } });
        pyodide.setStderr({ batched: (text) => { outputEl.textContent += text + '\n'; } });

        try {
            await pyodide.runPythonAsync(code);
            statusEl.textContent = 'Выполнено';
        } catch (err) {
            outputEl.textContent += '\n' + err.message;
            statusEl.textContent = 'Ошибка';
        }
    }

    function initCodeEditor() {
        const runBtn = document.getElementById('runCodeBtn');
        const codeInput = document.getElementById('codeInput');
        if (!runBtn || !codeInput) return;

        // Загружаем Pyodide сразу после открытия редактора
        loadPyodide();

        runBtn.addEventListener('click', () => {
            runPythonCode(codeInput.value);
        });

        codeInput.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'Enter') {
                e.preventDefault();
                runBtn.click();
            }
        });
    }

    window.initCodeEditor = initCodeEditor;
})();