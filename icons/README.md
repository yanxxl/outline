# Icons for HTML Outline Generator

This extension can use icons in the following sizes:
- 16x16 px
- 32x32 px
- 48x48 px
- 128x128 px

For development purposes, Firefox will use the SVG icon (icon.svg) which works at any size.

If you want to create PNG icons, you can:
1. Convert the icon.svg file to PNG format at the required sizes
2. Use an online converter like https://convertio.co/svg-png/
3. Use image editing software like GIMP or Photoshop
4. Use command line tools like ImageMagick:
   ```
   convert -background none -resize 16x16 icon.svg icon16.png
   convert -background none -resize 32x32 icon.svg icon32.png
   convert -background none -resize 48x48 icon.svg icon48.png
   convert -background none -resize 128x128 icon.svg icon128.png
   ```