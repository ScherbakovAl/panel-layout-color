import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as Keyboard from 'resource:///org/gnome/shell/ui/status/keyboard.js';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';

export default class PanelLayoutColorExtension extends Extension {
    enable() {
        this._settings = this.getSettings();
        this._settingsId = this._settings.connect('changed::colors', () => this._update());
        this._manager = Keyboard.getInputSourceManager();
        this._signalId = this._manager.connect('current-source-changed', () => this._update());
        this._update();
    }

    disable() {
        this._manager.disconnect(this._signalId);
        this._settings.disconnect(this._settingsId);
        this._manager = null;
        this._settings = null;
        Main.panel.set_style(null);
    }

    _update() {
        // Input source id -> panel background color. Sources not listed keep the theme default.
        const colors = this._settings.get_value('colors').deepUnpack();
        const color = colors[this._manager.currentSource?.id];
        Main.panel.set_style(color ? `background-color: ${color};` : null);
    }
}
