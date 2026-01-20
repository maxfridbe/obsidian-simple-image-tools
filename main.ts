import { Plugin, MarkdownView, setIcon } from 'obsidian';

export default class SimpleImageToolsPlugin extends Plugin {
    overlay: HTMLElement | null = null;
    currentImg: HTMLElement | null = null;
    hideTimeout: number | null = null;
    lastMousePos: { x: number, y: number } | null = null;
    activeMenu: HTMLElement | null = null;

    async onload() {
        this.registerDomEvent(document, 'mouseover', (evt: MouseEvent) => {
            const target = evt.target as HTMLElement;
            if (target.tagName === 'IMG' && (target.closest('.image-embed') || target.closest('.internal-embed'))) {
                this.showOverlay(target, evt);
            } else if (this.overlay && !this.overlay.contains(target) && !this.activeMenu) {
                 this.startHideTimer();
            }
        });

        document.body.addEventListener('mouseover', (evt) => {
             // Keep overlay visible if hovering overlay OR an active menu
             const target = evt.target as Node;
             if ((this.overlay && this.overlay.contains(target)) || (this.activeMenu && this.activeMenu.contains(target))) {
                 this.cancelHideTimer();
             }
        });

        // Close menu on click outside
        document.addEventListener('click', (evt) => {
            if (this.activeMenu && !this.activeMenu.contains(evt.target as Node) && !this.overlay?.contains(evt.target as Node)) {
                this.closeMenu();
            }
        });
    }

    onunload() {
        if (this.overlay) {
            this.overlay.remove();
        }
        this.closeMenu();
    }

    closeMenu() {
        if (this.activeMenu) {
            this.activeMenu.remove();
            this.activeMenu = null;
        }
    }

    createOverlay() {
        this.overlay = document.body.createDiv({ cls: 'image-resizer-handle' });
        
        // --- Resize ---
        this.createBtn(this.overlay, 'zoom-out', 'Zoom Out', () => this.resizeImage(-100));
        this.createBtn(this.overlay, 'zoom-in', 'Zoom In', () => this.resizeImage(100));
        
        this.createSeparator();

        // --- Align ---
        this.createBtn(this.overlay, 'align-left', 'Align Left', () => this.alignImage('left'));
        this.createBtn(this.overlay, 'align-center', 'Align Center', () => this.alignImage('center'));
        this.createBtn(this.overlay, 'align-right', 'Align Right', () => this.alignImage('right'));

        this.createSeparator();

        // --- Border (Submenu) ---
        const btnBorder = this.createBtn(this.overlay, 'square', 'Border Settings', (e, btn) => this.toggleBorderMenu(btn));

        // --- Color (Submenu) ---
        const btnColor = this.createBtn(this.overlay, 'palette', 'Border Color', (e, btn) => this.toggleColorMenu(btn));

        this.overlay.addEventListener('mouseleave', () => {
            if (!this.activeMenu) this.startHideTimer();
        });
    }

    createBtn(parent: HTMLElement, icon: string, tooltip: string, onClick: (e: MouseEvent, btn: HTMLElement) => void) {
        const btn = parent.createEl('button', { cls: 'image-resizer-btn', attr: { 'aria-label': tooltip } });
        setIcon(btn, icon);
        btn.onclick = (e) => {
            e.stopPropagation();
            onClick(e, btn);
        };
        return btn;
    }

    createSeparator() {
        if (!this.overlay) return;
        const sep = this.overlay.createEl('div');
        sep.style.width = '1px';
        sep.style.backgroundColor = 'rgba(255,255,255,0.2)';
        sep.style.margin = '0 2px';
    }

    showOverlay(img: HTMLElement, evt: MouseEvent) {
        this.cancelHideTimer();
        if (!this.overlay) this.createOverlay();
        this.currentImg = img;
        this.lastMousePos = { x: evt.clientX, y: evt.clientY };
        
        if (!this.overlay) return;

        const rect = img.getBoundingClientRect();
        this.overlay.style.top = `${rect.top + 10}px`;
        this.overlay.style.left = `${rect.left + 10}px`;
        this.overlay.classList.add('visible');
    }

    startHideTimer() {
        if (this.hideTimeout) window.clearTimeout(this.hideTimeout);
        this.hideTimeout = window.setTimeout(() => {
            if (this.overlay) this.overlay.classList.remove('visible');
            this.currentImg = null;
            this.lastMousePos = null;
            this.closeMenu();
        }, 300);
    }

    cancelHideTimer() {
        if (this.hideTimeout) {
            window.clearTimeout(this.hideTimeout);
            this.hideTimeout = null;
        }
    }

    // --- Menus ---

    toggleBorderMenu(parentBtn: HTMLElement) {
        if (this.activeMenu) {
            this.closeMenu();
            return;
        }

        const menu = document.body.createDiv({ cls: 'image-resizer-submenu' });
        this.activeMenu = menu;

        // Position menu
        const rect = parentBtn.getBoundingClientRect();
        menu.style.top = `${rect.bottom + 6}px`;
        menu.style.left = `${rect.left}px`;

        // Content
        const toggleBtn = menu.createEl('button', { cls: 'submenu-item', text: 'Toggle Border' });
        setIcon(toggleBtn, 'check-square'); // Visual indicator
        toggleBtn.onclick = (e) => { e.stopPropagation(); this.toggleBorder(); };

        menu.createDiv({ cls: 'submenu-divider' });

        const addWidthItem = (label: string, value: string) => {
            const item = menu.createEl('button', { cls: 'submenu-item', text: label });
            item.onclick = (e) => { e.stopPropagation(); this.setBorderWidth(value); };
        };

        addWidthItem('Thin (1px)', 'bw-thin');
        addWidthItem('Medium (3px)', 'bw-medium');
        addWidthItem('Thick (6px)', 'bw-thick');
    }

    toggleColorMenu(parentBtn: HTMLElement) {
        if (this.activeMenu) {
            this.closeMenu();
            return;
        }

        const menu = document.body.createDiv({ cls: 'image-resizer-submenu' });
        this.activeMenu = menu;

        const rect = parentBtn.getBoundingClientRect();
        menu.style.top = `${rect.bottom + 6}px`;
        menu.style.left = `${rect.left - 50}px`; // Shift left slightly to fit

        const grid = menu.createDiv({ cls: 'color-swatches-grid' });
        
        const colors = [
            { name: 'Black', val: 'b-black', hex: 'black' },
            { name: 'White', val: 'b-white', hex: 'white' },
            { name: 'Red', val: 'b-red', hex: '#e93147' },
            { name: 'Green', val: 'b-green', hex: '#08b94e' },
            { name: 'Blue', val: 'b-blue', hex: '#086ddd' },
            { name: 'Yellow', val: 'b-yellow', hex: '#ec7500' },
            { name: 'Purple', val: 'b-purple', hex: '#7d53de' },
            { name: 'Orange', val: 'b-orange', hex: '#ff9f1c' },
        ];

        colors.forEach(c => {
            const swatch = grid.createDiv({ cls: 'color-swatch' });
            swatch.style.backgroundColor = c.hex;
            swatch.title = c.name;
            swatch.onclick = (e) => { e.stopPropagation(); this.setBorderColor(c.val); };
        });
    }

    // --- Modification Logic ---

    async modifyImageLink(callback: (paramsParts: string[]) => string[]) {
        if (!this.currentImg) return;
        
        const view = this.app.workspace.getActiveViewOfType(MarkdownView);
        if (!view) return;

        const embedContainer = this.currentImg.closest('.image-embed') || this.currentImg.closest('.internal-embed');
        if (!embedContainer) return;

        let src = embedContainer.getAttribute('src');
        if (!src) return;
        src = decodeURIComponent(src);

        const editor = view.editor;
        const content = editor.getValue();
        
        const searchStr = `![[${src}`;
        let targetIndex = -1;

        if (this.lastMousePos) {
            try {
                const pos = editor.posAtCoords(this.lastMousePos);
                if (pos) {
                    const lineStart = editor.posToOffset({ line: pos.line, ch: 0 });
                    const lineEnd = editor.posToOffset({ line: pos.line, ch: editor.getLine(pos.line).length });
                    const lineText = content.substring(lineStart, lineEnd);
                    
                    const idxInLine = lineText.indexOf(searchStr);
                    if (idxInLine !== -1) {
                        targetIndex = lineStart + idxInLine;
                    }
                }
            } catch (e) { /* ignore */ }
        }

        if (targetIndex === -1) {
            targetIndex = content.indexOf(searchStr);
        }

        if (targetIndex === -1) return;

        const endIndex = content.indexOf(']]', targetIndex);
        if (endIndex === -1) return;

        const fullLink = content.substring(targetIndex, endIndex + 2);
        
        let paramsPart = "";
        if (fullLink.includes('|')) {
            const pipeIndex = fullLink.indexOf('|');
            if (pipeIndex !== -1) {
                paramsPart = fullLink.substring(pipeIndex + 1, fullLink.length - 2);
            }
        }

        let paramsArray = paramsPart ? paramsPart.split('|') : [];
        
        paramsArray = callback(paramsArray);

        const newParams = paramsArray.join('|');
        const newLink = newParams ? `![[${src}|${newParams}]]` : `![[${src}]]`;
        
        editor.replaceRange(
            newLink, 
            editor.offsetToPos(targetIndex), 
            editor.offsetToPos(endIndex + 2)
        );
    }

    async resizeImage(delta: number) {
        this.modifyImageLink((params) => {
            let widthIndex = -1;
            for (let i = params.length - 1; i >= 0; i--) {
                if (/^\d+$/.test(params[i])) {
                    widthIndex = i;
                    break;
                }
            }

            let newWidth = 0;
            if (widthIndex !== -1) {
                const currentWidth = parseInt(params[widthIndex]);
                newWidth = currentWidth + delta;
                params[widthIndex] = newWidth.toString();
            } else {
                newWidth = (this.currentImg?.clientWidth || 300) + delta;
                params.push(newWidth.toString());
            }
            
            if (widthIndex !== -1 && parseInt(params[widthIndex]) < 10) {
                 params[widthIndex] = "10";
            } else if (widthIndex === -1 && newWidth < 10) {
                 params[params.length - 1] = "10";
            }

            return params;
        });
    }

    async alignImage(align: 'left' | 'center' | 'right') {
        this.modifyImageLink((params) => {
            params = params.filter(p => p !== 'left' && p !== 'center' && p !== 'right');

            if (align !== 'left') {
                const lastParam = params[params.length - 1];
                const hasWidth = lastParam && /^\d+$/.test(lastParam);

                if (hasWidth) {
                    params.splice(params.length - 1, 0, align);
                } else {
                    params.push(align);
                }
            }
            return params;
        });
    }

    async toggleBorder() {
         this.modifyImageLink((params) => {
            if (params.includes('border')) {
                // Remove border and specific params
                return params.filter(p => p !== 'border' && !p.startsWith('b-') && !p.startsWith('bw-'));
            } else {
                const lastParam = params[params.length - 1];
                const hasWidth = lastParam && /^\d+$/.test(lastParam);
                if (hasWidth) {
                    params.splice(params.length - 1, 0, 'border');
                } else {
                    params.push('border');
                }
                return params;
            }
        });
    }

    async setBorderWidth(widthClass: string) {
        this.modifyImageLink((params) => {
            // Ensure border is on
            if (!params.includes('border')) params.push('border');
            
            // Remove existing width classes
            params = params.filter(p => !p.startsWith('bw-'));
            
            // Add new class
            const lastParam = params[params.length - 1];
            const hasWidth = lastParam && /^\d+$/.test(lastParam);
            if (hasWidth) {
                params.splice(params.length - 1, 0, widthClass);
            } else {
                params.push(widthClass);
            }
            return params;
        });
    }

    async setBorderColor(colorClass: string) {
        this.modifyImageLink((params) => {
            // Ensure border is on
            if (!params.includes('border')) params.push('border');
            
            // Remove existing color classes
            params = params.filter(p => !p.startsWith('b-') || p === 'border');
            
            // Add new color
            const lastParam = params[params.length - 1];
            const hasWidth = lastParam && /^\d+$/.test(lastParam);
            if (hasWidth) {
                params.splice(params.length - 1, 0, colorClass);
            } else {
                params.push(colorClass);
            }
            return params;
        });
    }
}