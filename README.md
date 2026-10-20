# Panel Layout Color

GNOME Shell extension that colors the top panel depending on the current keyboard layout.
Choose a color for each layout in the extension preferences; layouts without a color keep the theme default.

## Keyboard F-row

With an Aula F108 Pro keyboard, the same color also lights F1-F12. This needs the `f108-pro watch` service from [f108-pro](https://github.com/ScherbakovAl/f108-pro), which the extension calls over D-Bus (`io.github.scherbakoval.F108Pro.SetFRowColor`). Without the service, only the panel changes.

## Install from source

```sh
git clone https://github.com/ScherbakovAl/panel-layout-color.git
cd panel-layout-color
gnome-extensions pack panel-layout-color@scherbakoval.github.io
gnome-extensions install panel-layout-color@scherbakoval.github.io.shell-extension.zip
```

Then log out and back in, and enable the extension.

## License

GPL-2.0-or-later
