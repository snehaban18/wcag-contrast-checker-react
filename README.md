# WCAG Contrast Checker v2 (Chrome Extension)

This is a rebuilt version of the WCAG Contrast Checker Chrome extension, now using a modern architecture with **Vite**, **TypeScript** and **React**.

This Chrome extension helps web developers and designers check text color contrast against WCAG 2.1 AA and AAA standards, ensuring their content is accessible to users with visual impairments.

This project is a complete rewrite of the original vanilla JavaScript extension, focusing on improved performance, maintainability, and a better developer experience.

## Key Architectural Changes

The previous version was built with vanilla JavaScript and manual DOM manipulation. This new version introduces a more robust and scalable architecture:

- **Build Tool**: Migrated from manual script loading to **Vite** for fast, modern builds.
- **UI Framework**: Replaced vanilla JS with **React** for building the popup.
- **Language**: **TypeScript**
- **Testing**: Integrated **Vitest** and **Playwright** for unit and end-to-end testing.

## Features

- **Real-time Contrast Checking**: Analyze text and background colors directly from the extension popup.
- **Color Pickers**: Easily select or manually input hex color codes.
- **WCAG 2.1 Compliance**: Instantly see whether the color combination passes AA and AAA levels for normal and large text.
- **Context Menu Integration**: Right-click on any selected text on a webpage to check its contrast.
- **Auto-detect Selected Colors**: The popup automatically populates with the colors of any selected text on the page.

## Installation for Development

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd wcag-contrast-checker-2
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Run the development server:**
    This will watch for file changes and rebuild the extension automatically.
    ```bash
    npm run dev
    ```

4.  **Load the extension in Chrome:**
    -   Navigate to `chrome://extensions`.
    -   Enable "Developer mode" (top-right corner).
    -   Click "Load unpacked".
    -   Select the `dist` folder from the project directory.

## How to Use

### Method 1: Using the Popup

1.  Click the extension icon in your browser's toolbar.
2.  If you have text selected on the page, the extension will automatically use its text and background colors.
3.  Otherwise, use the color pickers or enter hex codes to check a specific color pair.
4.  The contrast ratio and WCAG compliance results will update in real-time.

### Method 2: Using the Context Menu

1.  Highlight any text on a webpage.
2.  Right-click to open the context menu.
3.  Select "Check Color Contrast".
4.  The results will be displayed in an overlay on the page and also sent to the popup.

## WCAG 2.1 Contrast Requirements

- **AA Level**:
  - Normal text (less than 18pt): 4.5:1 minimum contrast ratio
  - Large text (18pt or 14pt bold and larger): 3:1 minimum contrast ratio

- **AAA Level**:
  - Normal text (less than 18pt): 7:1 minimum contrast ratio
  - Large text (18pt or 14pt bold and larger): 4.5:1 minimum contrast ratio

## Development

### Project Structure

This project is built with:
- Vite for building the extension
- React for the extension logic
- Chrome Extension APIs for browser integration

### Key Files

- `manifest.json` - Extension configuration and permissions
- `src/index.html` - Popup interface HTML
- `src/popup.tsx` - Popup functionality and UI logic
- `src/content.js` - Content script for extracting colors from selected text
- `src/background.js` - Background script for context menu functionality
- `src/components/Popup.tsx` - React Popup component

### Testing

The extension includes automated tests using Playwright. To run the tests, execute the following command:
```
npm run test
``` 

