import React, { useState, useEffect } from 'react';
import Color from 'color';

// --- CONSTANTS ---
const WCAG_AA_NORMAL = 4.5;
const WCAG_AA_LARGE = 3;
const WCAG_AAA_NORMAL = 7;
const WCAG_AAA_LARGE = 4.5;
const DEFAULT_TEXT_COLOR = '#000000';
const DEFAULT_BG_COLOR = '#FFFFFF';
const DEFAULT_SAMPLE_TEXT = 'No text selected';

const Popup = () => {
  // State for the text inputs, which can be invalid during user input
  const [textColor, setTextColor] = useState(DEFAULT_TEXT_COLOR);
  const [bgColor, setBgColor] = useState(DEFAULT_BG_COLOR);

  // State for the color picker, which must always have a valid hex value
  const [textPickerColor, setTextPickerColor] = useState(DEFAULT_TEXT_COLOR);
  const [bgPickerColor, setBgPickerColor] = useState(DEFAULT_BG_COLOR);

  const [selectedText, setSelectedText] = useState(DEFAULT_SAMPLE_TEXT);
  const [isTextColorValid, setIsTextColorValid] = useState(true);
  const [isBgColorValid, setIsBgColorValid] = useState(true);

  // This effect hook gets data from the content script when the popup opens.
  useEffect(() => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) {
        chrome.tabs.sendMessage(tabs[0].id, { action: 'getSelectionData' }, (response) => {
          console.log("Sneha - getSelection data in popup.tsx: ", response);
          if (chrome.runtime.lastError) {
              console.error(chrome.runtime.lastError.message);
            return;
          }
          if (response && response.status === 'success') {
            const newTextColor = Color(response.data.textColor).hex();
            const newBgColor = Color(response.data.backgroundColor).hex();
            // Sync all color states when data is received
            setTextColor(newTextColor);
            setTextPickerColor(newTextColor);
            setBgColor(newBgColor);
            setBgPickerColor(newBgColor);
            setSelectedText(response.data.selectedText);
            setIsTextColorValid(true);
            setIsBgColorValid(true);
          } else {
            // If there's no selection, reset to default values.
            setTextColor(DEFAULT_TEXT_COLOR);
            setTextPickerColor(DEFAULT_TEXT_COLOR);
            setBgColor(DEFAULT_BG_COLOR);
            setBgPickerColor(DEFAULT_BG_COLOR);
            setSelectedText(DEFAULT_SAMPLE_TEXT);
            setIsTextColorValid(true);
            setIsBgColorValid(true);
          }
        });
      }
    });
  }, []);

  const isValidHex = (color: string) => /^#([0-9A-F]{3}){1,2}$/i.test(color);

  // Convert 3-digit hex to 6-digit hex, since color picker only supports 6-digit hex
  const toSixDigitHex = (hex: string): string => {
    if (hex.length === 4) {
      const r = hex.charAt(1);
      const g = hex.charAt(2);
      const b = hex.charAt(3);
      return `#${r}${r}${g}${g}${b}${b}`;
    }
    return hex;
  };

  const handleColorChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    setters: {
      updateTextColor: (color: string) => void;
      updatePickerValue: (color: string) => void;
      updateColorValidity: (isValid: boolean) => void;
    },
    isFromPicker: boolean
  ) => {
    const newColor = e.target.value;
    setters.updateTextColor(newColor);

    const isValid = isFromPicker ? true : isValidHex(newColor);
    setters.updateColorValidity(isValid);

    if (isValid) {
      const sixDigitColor = toSixDigitHex(newColor);
      setters.updatePickerValue(sixDigitColor);
    }
  };

  let contrast = 0;
  try {
    if (isTextColorValid && isBgColorValid) {
      contrast = Color(textColor).contrast(Color(bgColor));
    }
  } catch (error) {
    // Errors are expected here when typing an incomplete hex code, so we can ignore them.
  }
  const ratio = contrast.toFixed(2);

  const compliance = {
    aaNormal: contrast >= WCAG_AA_NORMAL,
    aaLarge: contrast >= WCAG_AA_LARGE,
    aaaNormal: contrast >= WCAG_AAA_NORMAL,
    aaaLarge: contrast >= WCAG_AAA_LARGE,
  };

  const ComplianceResult = ({ didPass }: { didPass: boolean }) => (
    <div className={`compliance-result ${didPass ? 'pass' : 'fail'}`}>
      {didPass ? 'Pass' : 'Fail'}
    </div>
  );

  return (
    <main className="font-sans w-[350px] p-4 m-0">
      <h1 className="text-xl font-bold mt-0 mb-2 pb-2 text-gray-800 border-b border-gray-200 pt-2.5">WCAG 2.1 Contrast Checker</h1>
      <div className="flex flex-col gap-4">
        <section aria-labelledby="color-inputs-heading">
          <h2 id="color-inputs-heading" className="sr-only">Color Inputs</h2>
          <div role="group" className="flex items-center gap-2.5">
            <label htmlFor="text-color" className="w-30 font-medium">Text Color:</label>
            <input
              type="color"
              id="text-color"
              value={textPickerColor} // Bound to the "valid" state
              onChange={(e) => handleColorChange(e, { updateTextColor: setTextColor, updatePickerValue: setTextPickerColor, updateColorValidity: setIsTextColorValid }, true)}
              className="w-10 h-10 border-none"
            />
            <input
              type="text"
              id="text-hex"
              value={textColor} // Bound to the "live" state
              onChange={(e) => handleColorChange(e, { updateTextColor: setTextColor, updatePickerValue: setTextPickerColor, updateColorValidity: setIsTextColorValid }, false)}
              className="w-20 p-1.5 border border-gray-300 rounded"
            />
            {!isTextColorValid && <span className="text-red-500 text-xs">Invalid</span>}
          </div>
          <div role="group" className="flex items-center gap-2.5 mt-2">
            <label htmlFor="bg-color" className="w-30 font-medium">Background Color:</label>
            <input
              type="color"
              id="bg-color"
              value={bgPickerColor} // Bound to the "valid" state
              onChange={(e) => handleColorChange(e, { updateTextColor: setBgColor, updatePickerValue: setBgPickerColor, updateColorValidity: setIsBgColorValid }, true)}
              className="w-10 h-10 border-none"
            />
            <input
              type="text"
              id="bg-hex"
              value={bgColor} // Bound to the "live" state
              onChange={(e) => handleColorChange(e, { updateTextColor: setBgColor, updatePickerValue: setBgPickerColor, updateColorValidity: setIsBgColorValid }, false)}
              className="w-20 p-1.5 border border-gray-300 rounded"
            />
            {!isBgColorValid && <span className="text-red-500 text-xs">Invalid</span>}
          </div>
        </section>

        <figure className="p-4 rounded border-gray-300 border-2 text-base text-center max-h-[100px] overflow-auto" style={{ color: textColor, backgroundColor: bgColor }}>
          <figcaption className="sr-only">Sample text preview</figcaption>
          <p id="display-text">{selectedText}</p>
        </figure>

        <section aria-labelledby="contrast-results-heading" className="p-2.5 border border-gray-100 rounded bg-gray-50">
          <h2 id="contrast-results-heading" className="sr-only">Contrast Results</h2>
          <div className="text-center mb-4">
            <div id="contrast-ratio" aria-live="polite">Contrast Ratio: {isTextColorValid && isBgColorValid ? `${ratio}:1` : 'Invalid'}</div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between py-2 border-b border-gray-200">
              <h3 className="font-bold text-lg">AA</h3>
              <div className="flex gap-8 text-center">
                <div id="aa-normal"><ComplianceResult didPass={compliance.aaNormal} /><div className="text-xs text-gray-500">Normal Text ({WCAG_AA_NORMAL}:1)</div></div>
                <div id="aa-large"><ComplianceResult didPass={compliance.aaLarge} /><div className="text-xs text-gray-500">Large Text ({WCAG_AA_LARGE}:1)</div></div>
              </div>
            </div>
            <div className="flex items-center justify-between py-2">
              <h3 className="font-bold text-lg">AAA</h3>
              <div className="flex gap-8 text-center">
                <div id="aaa-normal"><ComplianceResult didPass={compliance.aaaNormal} /><div className="text-xs text-gray-500">Normal Text ({WCAG_AAA_NORMAL}:1)</div></div>
                <div id="aaa-large"><ComplianceResult didPass={compliance.aaaLarge} /><div className="text-xs text-gray-500">Large Text ({WCAG_AAA_LARGE}:1)</div></div>
              </div>
            </div>
          </div>
        </section>

        <p className="text-xs text-gray-500 text-center mt-2">
          Tip: Select text on any page, right-click, and choose 'Check Contrast' to automatically load colors.
        </p>
      </div>
    </main>
  );
};

export default Popup;