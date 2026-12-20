# 🆓PC:// in MECH-OS Touch

Use the original standalone MECH-OS Touch edition supplied with the Touch kit (the one with a native æ workspace menu; not the older `mech-os.html`). From this FreePC folder:

```sh
node attach-mech-os-touch.cjs /path/to/MECH-OS-Touch.html /path/to/MECH-OS-Touch-FreePC.html
```

Open the new HTML locally. Tap the **æ boy** menu, then **🆓PC://**. The bilingual workshop opens inside the existing workspace. Select **Español LATAM** or **English** there. This does not translate the rest of the host. Export files directly to your own device; downloads only happen after you approve the current preview. The source and any existing output are never overwritten.

The workshop is embedded in an iframe allowed to run its own script and download files, with no same-origin access, top navigation, popups, or network connection. It gets no authority from the parent. Existing host features may still have their original links or network behavior. This is a browser build, not a bootable operating system, a Victus install, or a running NOCA integration.
