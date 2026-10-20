import Adw from 'gi://Adw';
import Gdk from 'gi://Gdk';
import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import GnomeDesktop from 'gi://GnomeDesktop?version=4.0';
import Gtk from 'gi://Gtk';
import {ExtensionPreferences} from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

const FALLBACK_COLOR = '#3584e4';

export default class PanelLayoutColorPreferences extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        const settings = this.getSettings();
        window._settings = settings;

        const sources = new Gio.Settings({schema_id: 'org.gnome.desktop.input-sources'})
            .get_value('sources').deepUnpack();
        const xkbInfo = new GnomeDesktop.XkbInfo();

        const group = new Adw.PreferencesGroup({
            title: 'Panel color',
            description: 'Layouts without a custom color keep the theme default',
        });

        const setColor = (id, color) => {
            const colors = settings.get_value('colors').deepUnpack();
            if (color)
                colors[id] = color;
            else
                delete colors[id];
            settings.set_value('colors', new GLib.Variant('a{ss}', colors));
        };

        for (const [type, id] of sources) {
            let title = id;
            if (type === 'xkb') {
                const [found, displayName] = xkbInfo.get_layout_info(id);
                if (found)
                    title = displayName;
            }

            const saved = settings.get_value('colors').deepUnpack()[id];
            const rgba = new Gdk.RGBA();
            rgba.parse(saved ?? FALLBACK_COLOR);

            const button = new Gtk.ColorDialogButton({
                dialog: new Gtk.ColorDialog({with_alpha: false}),
                rgba,
                sensitive: Boolean(saved),
                valign: Gtk.Align.CENTER,
            });
            const toggle = new Gtk.Switch({
                active: Boolean(saved),
                valign: Gtk.Align.CENTER,
                tooltip_text: 'Custom color',
            });

            button.connect('notify::rgba', () => {
                if (toggle.active)
                    setColor(id, button.rgba.to_string());
            });
            toggle.connect('notify::active', () => {
                button.sensitive = toggle.active;
                setColor(id, toggle.active ? button.rgba.to_string() : null);
            });

            const row = new Adw.ActionRow({title, subtitle: id});
            row.add_suffix(button);
            row.add_suffix(toggle);
            group.add(row);
        }

        const page = new Adw.PreferencesPage();
        page.add(group);
        window.add(page);
    }
}
