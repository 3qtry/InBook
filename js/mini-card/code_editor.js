(function() {
    let pyodideReady = false;
    let pyodide = null;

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
            outputEl.textContent = 'Python ещё загружается. Попробуйте через секунду.';
            return;
        }

        statusEl.textContent = 'Выполнение...';
        outputEl.textContent = '';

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
        const copyBtn = document.getElementById('copyCodeBtn');
        const clearBtn = document.getElementById('clearCodeBtn');
        const codeInput = document.getElementById('codeInput');
        const lineNumbers = document.getElementById('lineNumbers');
        const statusEl = document.getElementById('editorStatus');
        if (!runBtn || !codeInput || !lineNumbers) return;

        // Функция обновления нумерации строк
        function updateLineNumbers() {
            const lines = codeInput.value.split('\n').length;
            let numbers = '';
            for (let i = 1; i <= lines; i++) {
                numbers += i + '\n';
            }
            lineNumbers.textContent = numbers;
        }

        // Синхронизация прокрутки
        codeInput.addEventListener('scroll', () => {
            lineNumbers.scrollTop = codeInput.scrollTop;
        });

        // Обновление при вводе
        codeInput.addEventListener('input', updateLineNumbers);

        // Обновление при изменении размера textarea (resize)
        const resizeObserver = new ResizeObserver(() => {
            updateLineNumbers();
        });
        resizeObserver.observe(codeInput);

        // Первоначальное обновление
        updateLineNumbers();

        // Загрузка Pyodide
        loadPyodide();

        // Кнопка запуска
        runBtn.addEventListener('click', () => {
            runPythonCode(codeInput.value);
        });

        // Кнопка копирования
        copyBtn.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(codeInput.value);
                showNotification('Код скопирован!');
            } catch (err) {
                console.error('Ошибка копирования:', err);
            }
        });

        // Кнопка очистки
        clearBtn.addEventListener('click', () => {
            codeInput.value = '';
            updateLineNumbers();
            codeInput.focus();
        });

        // Горячая клавиша Ctrl+Enter
        codeInput.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'Enter') {
                e.preventDefault();
                runBtn.click();
            }
        });

        // Кнопка удаления редактора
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