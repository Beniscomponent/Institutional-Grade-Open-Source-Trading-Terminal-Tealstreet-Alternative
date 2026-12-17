/**
 * SCHIZO_TERMINAL: TradingView localStorage Settings Management
 *
 * This file manages TradingView localStorage settings in two categories:
 *
 * 1. FORCED SETTINGS (FORCED_TRADING_PROPERTIES)
 *    - Applied on EVERY page load, regardless of user preferences
 *    - Used for settings that must be consistent for our features to work
 *    - Users cannot override these
 *
 * 2. DEFAULT SETTINGS (DEFAULT_TRADING_PROPERTIES)
 *    - Applied only on first load (when tvInitOverridesSet flag is not set)
 *    - Users can customize these after first load
 *    - Good for sensible defaults that users might want to change
 *
 * To add a new forced setting: Add it to FORCED_TRADING_PROPERTIES
 * To add a new default setting: Add it to DEFAULT_TRADING_PROPERTIES
 *
 * IMPORTANT: Keep in sync with apps/web/src/components/chart/tvForcedSettings.ts
 */

// ============================================================================
// FORCED SETTINGS - Always applied, users cannot override
// ============================================================================
var FORCED_TRADING_PROPERTIES = {
  // lineLength controls the label offset for order/position lines
  // Must be 80 for our transparent price axis and line rendering to work correctly
  lineLength: 80,
};

// Forced scale properties - currently empty, fontSize moved to defaults
var FORCED_SCALES_PROPERTIES = {};

// ============================================================================
// DEFAULT SETTINGS - Applied on first load only, users can customize
// ============================================================================
var DEFAULT_SCALES_PROPERTIES = {
  // fontSize controls the font size for price and time axis labels
  // 14px is the standard TradingView default - users can customize after first load
  fontSize: 14,
};

var DEFAULT_TRADING_PROPERTIES = {
  showPositions: true,
  positionPL: {
    visibility: true,
    display: 0,
  },
  bracketsPL: {
    visibility: true,
    display: 0,
  },
  showOrders: true,
  showExecutions: true,
  showExecutionsLabels: false,
  showReverse: false,
  horizontalAlignment: 0,
  extendLeft: false,
  lineWidth: 1,
  lineStyle: 2,
};

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Apply forced settings to tradingProperties object
 * Returns true if any changes were made
 */
function applyForcedTradingProperties(tradingProps) {
  var changed = false;
  for (var key in FORCED_TRADING_PROPERTIES) {
    if (FORCED_TRADING_PROPERTIES.hasOwnProperty(key)) {
      if (tradingProps[key] !== FORCED_TRADING_PROPERTIES[key]) {
        tradingProps[key] = FORCED_TRADING_PROPERTIES[key];
        changed = true;
      }
    }
  }
  return changed;
}

/**
 * Enforce forced tradingProperties in localStorage
 * Safe to call multiple times - only writes if changes needed
 */
function enforceForcedSettings() {
  try {
    var chartProps = JSON.parse(localStorage.getItem('tradingview.chartproperties') || '{}');
    var changed = false;

    // Enforce trading properties
    if (!chartProps.tradingProperties) {
      chartProps.tradingProperties = {};
    }
    if (applyForcedTradingProperties(chartProps.tradingProperties)) {
      changed = true;
    }

    if (changed) {
      localStorage.setItem('tradingview.chartproperties', JSON.stringify(chartProps));
    }
  } catch (e) {
    console.error('SCHIZO_TERMINAL: Failed to enforce forced settings:', e);
  }
}

// ============================================================================
// Main Patch Function
// ============================================================================

function patchLocalStorage() {
  // Disable TradingView logging
  localStorage.setItem('tv.logger.loglevel', '0');
  localStorage.setItem('tv.logger.logHighRate', 'false');

  // Trading chart property overrides
  localStorage.setItem(
    'tradingview.trading.chart.proterty',
    JSON.stringify({
      showSellBuyButtons: 0,
      noConfirmEnabled: 1,
      qweqrq: 0,
      showPricesWithZeroVolume: 1,
      showSpread: 1,
      orderExecutedSoundParams: '{"enabled":0,"name":"alert/alarm_clock"}',
    }),
  );

  // STEP 1: Always enforce forced settings (runs every time)
  enforceForcedSettings();

  // STEP 2: Apply defaults only on first load
  var tvInitOverridesSet = 'tradingview.schizoterminal.setOverrides';
  if (localStorage.getItem(tvInitOverridesSet) !== 'true') {
    var currChartProperties = {};
    try {
      currChartProperties = JSON.parse(localStorage.getItem('tradingview.chartproperties') || '{}');
    } catch (e) {
      console.error(e);
    }

    // Merge default settings with existing (defaults don't override user customizations)
    var existingTradingProps = currChartProperties.tradingProperties || {};
    var existingScalesProps = currChartProperties.scalesProperties || {};

    // Apply defaults first, then forced settings on top
    var newTradingProps = Object.assign(
      {},
      DEFAULT_TRADING_PROPERTIES,
      existingTradingProps,
      FORCED_TRADING_PROPERTIES,
    );

    var newScalesProps = Object.assign({}, DEFAULT_SCALES_PROPERTIES, existingScalesProps, FORCED_SCALES_PROPERTIES);

    var newChartProperties = Object.assign({}, currChartProperties, {
      tradingProperties: newTradingProps,
      scalesProperties: newScalesProps,
    });

    localStorage.setItem('tradingview.chartproperties', JSON.stringify(newChartProperties));
    localStorage.setItem(tvInitOverridesSet, 'true');
  }
}

// Make it available globally
window.patchLocalStorage = patchLocalStorage;

// IMPORTANT: Call immediately when script loads so localStorage is patched
// BEFORE TradingView reads it during widget initialization
patchLocalStorage();
