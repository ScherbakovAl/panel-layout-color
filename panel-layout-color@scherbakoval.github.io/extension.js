import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as Keyboard from 'resource:///org/gnome/shell/ui/status/keyboard.js';
import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';

// f108-pro watch service: colors the F-row of an Aula F108 Pro keyboard.
const KEYBOARD_BUS_NAME = 'io.github.scherbakoval.F108Pro';
const KEYBOARD_OBJECT_PATH = '/io/github/scherbakoval/F108Pro';

export default class PanelLayoutColorExtension extends Extension {
    enable() {
        this._settings = this.getSettings();
        this._settingsId = this._settings.connect('changed::colors', () => this._update());
        this._manager = Keyboard.getInputSourceManager();
        this._signalId = this._manager.connect('current-source-changed', () => this._update());
        // Also resend the color when the keyboard service (re)starts.
        this._keyboardWatchId = Gio.bus_watch_name(Gio.BusType.SESSION, KEYBOARD_BUS_NAME,
            Gio.BusNameWatcherFlags.NONE, () => this._update(), null);
        this._update();
    }

    disable() {
        Gio.bus_unwatch_name(this._keyboardWatchId);
        this._manager.disconnect(this._signalId);
        this._settings.disconnect(this._settingsId);
        this._manager = null;
        this._settings = null;
        Main.panel.set_style(null);
        this._setKeyboardColor('');
    }

    _update() {
        // Input source id -> panel background color. Sources not listed keep the theme default.
        const colors = this._settings.get_value('colors').deepUnpack();
        const color = colors[this._manager.currentSource?.id];
        Main.panel.set_style(color ? `background-color: ${color};` : null);
        this._setKeyboardColor(color ?? '');
    }

    _setKeyboardColor(color) {
        // Fire and forget: the call fails harmlessly when the service is not running.
        Gio.DBus.session.call(KEYBOARD_BUS_NAME, KEYBOARD_OBJECT_PATH, KEYBOARD_BUS_NAME,
            'SetFRowColor', new GLib.Variant('(s)', [color]), null,
            Gio.DBusCallFlags.NO_AUTO_START, -1, null, (connection, result) => {
                try {
                    connection.call_finish(result);
                } catch {
                    // Service not running.
                }
            });
    }
}
