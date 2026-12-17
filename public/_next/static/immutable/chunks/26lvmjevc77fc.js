;!function(){try { var e="undefined"!=typeof globalThis?globalThis:"undefined"!=typeof global?global:"undefined"!=typeof window?window:"undefined"!=typeof self?self:{},n=(new e.Error).stack;n&&((e._debugIds|| (e._debugIds={}))[n]="c0aafc2a-35e5-0439-b2f7-ae0712fd8a63")}catch(e){}}();
(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,484562,e=>{e.v({actions:"GlobalCssTab-module__gYJlza__actions",container:"GlobalCssTab-module__gYJlza__container",description:"GlobalCssTab-module__gYJlza__description",editorContainer:"GlobalCssTab-module__gYJlza__editorContainer",header:"GlobalCssTab-module__gYJlza__header"})},59243,e=>{e.v({actions:"GlobalModuleTab-module__pIhfea__actions",container:"GlobalModuleTab-module__pIhfea__container",editorContainer:"GlobalModuleTab-module__pIhfea__editorContainer",errorAlert:"GlobalModuleTab-module__pIhfea__errorAlert",header:"GlobalModuleTab-module__pIhfea__header",headerRow:"GlobalModuleTab-module__pIhfea__headerRow",infoAlert:"GlobalModuleTab-module__pIhfea__infoAlert",instructionList:"GlobalModuleTab-module__pIhfea__instructionList",runtimeToggle:"GlobalModuleTab-module__pIhfea__runtimeToggle",runtimeWarning:"GlobalModuleTab-module__pIhfea__runtimeWarning",title:"GlobalModuleTab-module__pIhfea__title"})},661088,e=>{e.v({console:"ModuleConsole-module__nfRESq__console",content:"ModuleConsole-module__nfRESq__content",empty:"ModuleConsole-module__nfRESq__empty",entry:"ModuleConsole-module__nfRESq__entry",error:"ModuleConsole-module__nfRESq__error",header:"ModuleConsole-module__nfRESq__header",headerActions:"ModuleConsole-module__nfRESq__headerActions",info:"ModuleConsole-module__nfRESq__info",log:"ModuleConsole-module__nfRESq__log",message:"ModuleConsole-module__nfRESq__message",time:"ModuleConsole-module__nfRESq__time",warn:"ModuleConsole-module__nfRESq__warn"})},540612,e=>{e.v({buttonCaret:"ModuleEditor-module__I7-YEq__buttonCaret",consolePanel:"ModuleEditor-module__I7-YEq__consolePanel",consoleResizeHandle:"ModuleEditor-module__I7-YEq__consoleResizeHandle",container:"ModuleEditor-module__I7-YEq__container",editorCodeContainer:"ModuleEditor-module__I7-YEq__editorCodeContainer",editorFlexWrapper:"ModuleEditor-module__I7-YEq__editorFlexWrapper",editorLayout:"ModuleEditor-module__I7-YEq__editorLayout",editorLeft:"ModuleEditor-module__I7-YEq__editorLeft",editorOverflowWrapper:"ModuleEditor-module__I7-YEq__editorOverflowWrapper",editorWrapper:"ModuleEditor-module__I7-YEq__editorWrapper",header:"ModuleEditor-module__I7-YEq__header",headerActions:"ModuleEditor-module__I7-YEq__headerActions",modalForm:"ModuleEditor-module__I7-YEq__modalForm",modalTitleContainer:"ModuleEditor-module__I7-YEq__modalTitleContainer",moduleMetaColumn:"ModuleEditor-module__I7-YEq__moduleMetaColumn",moduleTimestamp:"ModuleEditor-module__I7-YEq__moduleTimestamp",previewContainer:"ModuleEditor-module__I7-YEq__previewContainer",previewContent:"ModuleEditor-module__I7-YEq__previewContent",previewFullContent:"ModuleEditor-module__I7-YEq__previewFullContent",previewWrapper:"ModuleEditor-module__I7-YEq__previewWrapper",referenceLayout:"ModuleEditor-module__I7-YEq__referenceLayout",renameIcon:"ModuleEditor-module__I7-YEq__renameIcon",runtimeToggle:"ModuleEditor-module__I7-YEq__runtimeToggle",runtimeWarning:"ModuleEditor-module__I7-YEq__runtimeWarning",savedModulesContainer:"ModuleEditor-module__I7-YEq__savedModulesContainer",tabs:"ModuleEditor-module__I7-YEq__tabs",templateBar:"ModuleEditor-module__I7-YEq__templateBar",templateDescription:"ModuleEditor-module__I7-YEq__templateDescription",templateName:"ModuleEditor-module__I7-YEq__templateName",tocContainer:"ModuleEditor-module__I7-YEq__tocContainer",tocHeading:"ModuleEditor-module__I7-YEq__tocHeading",tocItem:"ModuleEditor-module__I7-YEq__tocItem"})},166071,e=>{"use strict";var t=e.i(843476),n=e.i(271645),o=e.i(477189),a=e.i(245094),r=e.i(344036),r=r,i=e.i(166406),s=e.i(955135),l=e.i(247153),l=l,d=e.i(751904),c=e.i(118838),c=c,u=e.i(990162),m=e.i(551382),m=m,p=e.i(788191),y=e.i(987432),g=e.i(75538),b=e.i(444307),h=e.i(737149);e.i(785269);var f=e.i(322831),v=e.i(170319),T=e.i(477179),S=e.i(885072),C=e.i(913677),k=e.i(854714),O=e.i(772628),x=e.i(97834),w=e.i(677568),P=e.i(254911),A=e.i(146357),E=e.i(269917),M=e.i(246216),R=e.i(131777),F=e.i(931725);let _=()=>{let{t:e}=(0,f.useTranslation)();return(0,t.jsxs)("div",{style:{background:"rgba(24, 144, 255, 0.1)",border:"1px solid rgba(24, 144, 255, 0.3)",borderRadius:"var(--radius-sm)",padding:"var(--spacing-sm) var(--spacing-base)",marginTop:"var(--spacing-sm)",marginBottom:"var(--spacing-sm)",display:"flex",alignItems:"center",gap:"var(--spacing-sm)"},children:[(0,t.jsx)("span",{style:{color:"#1890ff",fontSize:"var(--font-size-h3)"},children:"⚠️"}),(0,t.jsxs)("span",{style:{color:"var(--text-primary)",fontSize:"var(--font-size-body)"},children:[(0,t.jsxs)("strong",{children:[e("trade.module-script-caution"),":"]})," ",e("trade.module-script-caution-message")]})]})};var N=e.i(277153),I=e.i(931611),L=e.i(964138);let D=`// Quick Scalp Strategy Hook
// Places buy orders using far touch price for market making

function useHotkeyHandler() {
  const { useActiveSymbol, useActiveAccount, useMarket, useTicker } = api.hooks;
  const [activeSymbol] = useActiveSymbol();
  const [activeAccount] = useActiveAccount();

  const market = useMarket(activeSymbol, activeAccount);
  const ticker = useTicker(activeSymbol, activeAccount);

  // Track order state
  const [ordersPlaced, setOrdersPlaced] = React.useState(0);

  return async () => {
    try {
      if (!ticker || !market) {
        api.toast.error('No market data available');
        return;
      }

      // Calculate spread
      const spread = ticker.ask - ticker.bid;
      const spreadPercent = (spread / ticker.bid) * 100;

      // Configuration
      const maxSpreadPercent = 0.1; // 0.1% max spread
      const notionalSize = 100; // $100 USD per side
      const nativeSize = api.utils.convertNotionalToNative(notionalSize, activeSymbol, activeAccount);

      // Check spread
      if (spreadPercent > maxSpreadPercent) {
        api.toast.warning(\`Spread too wide: \${spreadPercent.toFixed(3)}% (max: \${maxSpreadPercent}%)\`);
        return;
      }

      // Get far touch price for buy order
      const farTouchPrice = api.utils.getNearTouchPrice(
        api.constants.OrderSide.Buy,
        ticker,
        market,
        api.utils.getExchangeNameFromAccountName(activeAccount),
      );

      if (!farTouchPrice) {
        api.toast.warning('Bad price');
        return;
      }

      // Calculate buy price with offset and round to precision
      const buyPrice = api.utils.math.adjust(farTouchPrice - market.precision.price, market.precision.price);

      // Place buy order
      await api.orders.placeLimitOrder(activeSymbol, activeAccount, api.constants.OrderSide.Buy, {
        price: buyPrice,
        amount: nativeSize,
        timeInForce: api.constants.OrderTimeInForce.PostOnly,
      });

      setOrdersPlaced((prev) => prev + 1);
      const decimals = market?.precision?.price || 2;
      api.toast.success(
        \`Scalp #\${ordersPlaced + 1}: Buy @ \${buyPrice.toFixed(decimals)} (Spread: \${spreadPercent.toFixed(3)}%)\`,
      );
    } catch (error: any) {
      api.toast.error(\`Scalp error: \${error.message || 'Unknown error'}\`);
    }
  };
}`,B=`// Quick Size Order Hook
// This template shows how to place orders with specific sizes

function useHotkeyHandler() {
  const { useActiveSymbol, useActiveAccount } = api.hooks;
  const [activeSymbol] = useActiveSymbol();
  const [activeAccount] = useActiveAccount();

  // You can use React state if needed
  const [orderCount, setOrderCount] = React.useState(0);

  // Return the callback function
  return async () => {
    // Define your size in USD (notional)
    const notionalSize = 250; // Size in USD - customize this value
    const side = api.constants.OrderSide.Buy; // or .Sell
    const nativeSize = api.utils.convertNotionalToNative(notionalSize, activeSymbol, activeAccount);

    // Place market order with specific size
    try {
      await api.orders.placeMarketOrder(activeSymbol, activeAccount, side, { amount: nativeSize });
      setOrderCount((prev) => prev + 1);
      api.toast.success(\`Order #\${orderCount + 1}: Placed $\${notionalSize} \${side} order\`);
    } catch (error) {
      api.toast.error(error instanceof Error ? error.message : 'Failed to place order');
    }
  };
}`,z=`// Cancel All Orders Hook
// Cancels all open orders for the current symbol

function useHotkeyHandler() {
  const { useActiveSymbol, useActiveAccount, useOrders } = api.hooks;
  const [activeSymbol] = useActiveSymbol();
  const [activeAccount] = useActiveAccount();

  const orders = useOrders({ account: activeAccount });

  return async () => {
    // Get all open orders for current symbol
    const openOrders = orders.filter((order) => order.symbol === activeSymbol);

    if (openOrders.length === 0) {
      api.toast.info('No orders to cancel');
      return;
    }

    // Cancel all orders
    try {
      await api.orders.cancelOrders(activeAccount, openOrders);
      api.toast.success(\`Cancelled \${openOrders.length} orders\`);
    } catch (error) {
      api.toast.error(error instanceof Error ? error.message : 'Failed to cancel orders');
    }
  };
}`,j=`// Cancel Buy Orders Hook
// Cancels only buy orders for the current symbol

function useHotkeyHandler() {
  const { useActiveSymbol, useActiveAccount, useOrders } = api.hooks;
  const [activeSymbol] = useActiveSymbol();
  const [activeAccount] = useActiveAccount();

  const orders = useOrders({ account: activeAccount });

  return async () => {
    // Get all open buy orders for current symbol
    const buyOrders = orders.filter(
      (order) => order.symbol === activeSymbol && order.side === api.constants.OrderSide.Buy,
    );

    if (buyOrders.length === 0) {
      api.toast.info('No buy orders to cancel');
      return;
    }

    // Cancel all buy orders
    try {
      await api.orders.cancelOrders(activeAccount, buyOrders);
      api.toast.success(\`Cancelled \${buyOrders.length} buy orders\`);
    } catch (error) {
      api.toast.error(error instanceof Error ? error.message : 'Failed to cancel buy orders');
    }
  };
}`,U=`// Cancel Sell Orders Hook
// Cancels only sell orders for the current symbol

function useHotkeyHandler() {
  const { useActiveSymbol, useActiveAccount, useOrders } = api.hooks;
  const [activeSymbol] = useActiveSymbol();
  const [activeAccount] = useActiveAccount();

  const orders = useOrders({ account: activeAccount });

  return async () => {
    // Get all open sell orders for current symbol
    const sellOrders = orders.filter(
      (order) => order.symbol === activeSymbol && order.side === api.constants.OrderSide.Sell,
    );

    if (sellOrders.length === 0) {
      api.toast.info('No sell orders to cancel');
      return;
    }

    // Cancel all sell orders
    try {
      await api.orders.cancelOrders(activeAccount, sellOrders);
      api.toast.success(\`Cancelled \${sellOrders.length} sell orders\`);
    } catch (error) {
      api.toast.error(error instanceof Error ? error.message : 'Failed to cancel sell orders');
    }
  };
}`,H=`// Close Position Hook
// Closes the current position for the active symbol

function useHotkeyHandler() {
  const { useActiveSymbol, useActiveAccount, usePositions } = api.hooks;
  const [activeSymbol] = useActiveSymbol();
  const [activeAccount] = useActiveAccount();
  const positions = usePositions({ account: activeAccount, symbol: activeSymbol });

  return async () => {
    const position = positions.find((p) => p.symbol === activeSymbol && p.contracts !== 0);

    if (!position) {
      api.toast.info('No position to close');
      return;
    }

    // Determine opposite side to close position
    const closeSide =
      position.side === api.constants.PositionSide.Long ? api.constants.OrderSide.Sell : api.constants.OrderSide.Buy;

    // NATIVE contracts — the unit \`placeMarketOrder\`'s \`amount\` is in.
    //
    // \`position.contracts\` is documented as "always in whole units of base"
    // and differs from native by \`contractSize\`; \`extra.contractsNative\` is
    // the venue's own figure but can be STALE. Preferring it outright — which
    // this template used to do — closes a fraction of the position on a stale
    // read and reports success. Take the larger of the two once they are in
    // the same unit.
    const nativeFromBase = api.utils.convertBaseToNative(
      Math.abs(position.contracts),
      activeSymbol,
      activeAccount,
    );
    const amount = Math.max(Math.abs(position.extra?.contractsNative || 0), nativeFromBase);

    // Close position with market order
    try {
      await api.orders.placeMarketOrder(activeSymbol, activeAccount, closeSide, {
        amount,
        reduceOnly: true,
      });
      const pnlDisplay =
        position.unrealizedPnl >= 0
          ? \`+\${api.utils.formatCurrency(position.unrealizedPnl)}\`
          : api.utils.formatCurrency(position.unrealizedPnl);

      api.toast.success(\`Closing \${position.side} position (PnL: \${pnlDisplay})\`);
    } catch (error) {
      console.error('Failed to close position:', error);
      api.toast.error(error instanceof Error ? error.message : 'Failed to close position');
    }
  };
}`,$=`// Flatten All Positions Hook
// Emergency close all positions for the active account

function useHotkeyHandler() {
  const { useActiveAccount, usePositions } = api.hooks;
  const [activeAccount] = useActiveAccount();
  const positions = usePositions({ account: activeAccount });

  // Track closing progress with state
  const [isClosing, setIsClosing] = React.useState(false);

  return async () => {
    if (isClosing) {
      api.toast.warning('Already closing positions...');
      return;
    }

    const openPositions = positions.filter((p) => p.contracts !== 0);

    if (openPositions.length === 0) {
      api.toast.info('No positions to close');
      return;
    }

    setIsClosing(true);

    // Confirm action for safety
    const totalPnL = openPositions.reduce((sum, p) => sum + (p.unrealizedPnl || 0), 0);
    api.toast.info(\`Closing \${openPositions.length} positions (Total PnL: \${api.utils.formatCurrency(totalPnL)})\`);

    // Close all positions
    let closedCount = 0;
    let errors: string[] = [];

    for (const position of openPositions) {
      const closeSide =
        position.side === api.constants.PositionSide.Long ? api.constants.OrderSide.Sell : api.constants.OrderSide.Buy;

      try {
        // NATIVE contracts, and the LARGER of the two candidates once they are
        // in the same unit — \`position.contracts\` is base and differs by
        // \`contractSize\`, while \`extra.contractsNative\` is the venue's figure
        // and can be stale. Preferring the stale one closes a fraction of the
        // position and reports success.
        const nativeFromBase = api.utils.convertBaseToNative(
          Math.abs(position.contracts),
          position.symbol,
          activeAccount,
        );
        await api.orders.placeMarketOrder(position.symbol, activeAccount, closeSide, {
          amount: Math.max(Math.abs(position.extra?.contractsNative || 0), nativeFromBase),
          reduceOnly: true,
        });
        closedCount++;
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'Unknown error';
        errors.push(\`\${position.symbol}: \${errorMsg}\`);
        console.error(\`Failed to close \${position.symbol}:\`, error);
      }
    }

    setIsClosing(false);

    if (closedCount === openPositions.length) {
      api.toast.success(\`Successfully closed all \${closedCount} positions\`);
    } else {
      api.toast.warning(\`Closed \${closedCount} of \${openPositions.length} positions\`);
      if (errors.length > 0) {
        api.log.error('Failed positions:', errors.join(', '));
      }
    }
  };
}`,q=`// Limit Sell at Ask Hook
// This places a limit sell order at the current best ask price

function useHotkeyHandler() {
  const { useActiveSymbol, useActiveAccount } = api.hooks;
  const [activeSymbol] = useActiveSymbol();
  const [activeAccount] = useActiveAccount();

  // Get market data using the hook
  const market = api.hooks.useMarket(activeSymbol, activeAccount);
  const ticker = api.hooks.useTicker(activeSymbol, activeAccount);
  const exchangeName = api.utils.getExchangeNameFromAccountName(activeAccount);

  return async () => {
    if (!ticker) {
      api.toast.error('No ticker data available');
      return;
    }

    const notionalSize = 100; // Default size in USD
    const nativeSize = api.utils.convertNotionalToNative(notionalSize, activeSymbol, activeAccount);

    // Use getNearTouchPrice to get the best ask price for a sell order
    const price = api.utils.getNearTouchPrice(api.constants.OrderSide.Sell, ticker, market, exchangeName);

    if (!price || price <= 0) {
      api.toast.error('Unable to determine ask price');
      return;
    }

    // Place limit sell at near touch price (ask)
    try {
      await api.orders.placeLimitOrder(activeSymbol, activeAccount, api.constants.OrderSide.Sell, {
        price: price,
        amount: nativeSize,
        timeInForce: api.constants.OrderTimeInForce.PostOnly, // Maker only order
      });
      const decimals = market?.precision?.price || 2;
      api.toast.success(\`Limit sell placed at $\${price.toFixed(decimals)}\`);
    } catch (error) {
      console.error('Failed to place limit sell:', error);
      api.toast.error(error instanceof Error ? error.message : 'Failed to place order');
    }
  };
}`,G=`// Limit Buy at Bid Hook
// This places a limit buy order at the current best bid price

function useHotkeyHandler() {
  const { useActiveSymbol, useActiveAccount } = api.hooks;
  const [activeSymbol] = useActiveSymbol();
  const [activeAccount] = useActiveAccount();

  // Get market data using the hook
  const market = api.hooks.useMarket(activeSymbol, activeAccount);
  const ticker = api.hooks.useTicker(activeSymbol, activeAccount);
  const exchangeName = api.utils.getExchangeNameFromAccountName(activeAccount);

  return async () => {
    if (!ticker) {
      api.toast.error('No ticker data available');
      return;
    }

    const notionalSize = 100; // Default size in USD
    const nativeSize = api.utils.convertNotionalToNative(notionalSize, activeSymbol, activeAccount);

    // Use getNearTouchPrice to get the best bid price for a buy order
    const price = api.utils.getNearTouchPrice(api.constants.OrderSide.Buy, ticker, market, exchangeName);

    if (!price || price <= 0) {
      api.toast.error('Unable to determine bid price');
      return;
    }

    // Place limit buy at near touch price (bid)
    try {
      await api.orders.placeLimitOrder(activeSymbol, activeAccount, api.constants.OrderSide.Buy, {
        price: price,
        amount: nativeSize,
        timeInForce: api.constants.OrderTimeInForce.PostOnly, // Maker only order
      });
      const decimals = market?.precision?.price || 2;
      api.toast.success(\`Limit buy placed at $\${price.toFixed(decimals)}\`);
    } catch (error) {
      api.toast.error(error instanceof Error ? error.message : 'Failed to place order');
    }
  };
}`,W=`// Market Buy Order Hook
// Define your hook function that returns a callback

function useHotkeyHandler() {
  const { useActiveSymbol, useActiveAccount } = api.hooks;
  const [activeSymbol] = useActiveSymbol();
  const [activeAccount] = useActiveAccount();

  // Return the callback function that will be executed when the hotkey is pressed
  return async () => {
    // Place market buy order with a default size in USD (notional)
    const notionalSize = 100; // Size in USD - adjust this value as needed
    const nativeSize = api.utils.convertNotionalToNative(notionalSize, activeSymbol, activeAccount);

    try {
      await api.orders.placeMarketOrder(activeSymbol, activeAccount, api.constants.OrderSide.Buy, {
        amount: nativeSize,
      });
      api.toast.success(\`Market buy order placed for $\${notionalSize}\`);
    } catch (error) {
      api.toast.error(error instanceof Error ? error.message : 'Failed to place order');
    }
  };
}`,Y=`// Market Sell Order Hook
// Define a complete hook function that returns a callback

function useHotkeyHandler() {
  const { useActiveSymbol, useActiveAccount } = api.hooks;
  const [activeSymbol] = useActiveSymbol();
  const [activeAccount] = useActiveAccount();

  // Return the callback function that will be executed when the hotkey is pressed
  return async () => {
    // Place market sell order with a default size in USD (notional)
    const notionalSize = 100; // Size in USD - adjust this value as needed
    const nativeSize = api.utils.convertNotionalToNative(notionalSize, activeSymbol, activeAccount);

    try {
      await api.orders.placeMarketOrder(activeSymbol, activeAccount, api.constants.OrderSide.Sell, {
        amount: nativeSize,
      });
      api.toast.success(\`Market sell order placed for $\${notionalSize}\`);
    } catch (error) {
      api.toast.error(error instanceof Error ? error.message : 'Failed to place order');
    }
  };
}`,V=`// Navigation History Hook
// Tracks visited symbol:account pairs and provides back navigation

// Create persistent storage atom for history outside the hook
const historyAtom = api.jotai.createStorageAtom('navigation-history', []);

function useHotkeyHandler() {
  const { useActiveSymbol, useActiveAccount } = api.hooks;
  const [activeSymbol] = useActiveSymbol();
  const [activeAccount] = useActiveAccount();

  const [history, setHistory] = api.jotai.useAtom<string[]>(historyAtom);

  // Create current entry
  const currentEntry = \`\${activeSymbol}:\${activeAccount}\`;

  // Track changes to active symbol and account
  React.useEffect(() => {
    if (!activeSymbol || !activeAccount) return;

    // Don't add duplicates or if it's already the current entry
    if (history.length === 0 || history[0] !== currentEntry) {
      // Add to beginning of history, limit to last 20 entries
      setHistory((prev) => [currentEntry, ...prev.filter((entry) => entry !== currentEntry)].slice(0, 20));
    }
  }, [activeSymbol, activeAccount, currentEntry, history, setHistory]);

  // Return callback that navigates back through history
  return () => {
    // Skip current entry and go to previous one
    const previousEntry = history.find((entry) => entry !== currentEntry);

    if (!previousEntry) {
      api.toast.warning('No previous symbol/account in history');
      return;
    }

    // Parse the entry
    const [symbol, account] = previousEntry.split(':');

    if (!symbol || !account) {
      api.toast.error('Invalid history entry format');
      return;
    }

    // Navigate to previous symbol and account
    api.utils.setActiveSymbol(symbol, account);

    // Show confirmation
    api.toast.success(\`Navigated back to \${symbol} on \${account}\`);

    // Optional: Show history summary
    if (history.length > 1) {
      const remaining = history.filter((entry) => entry !== previousEntry).length;
      api.log.info(\`History: \${remaining} more entries available\`);
    }
  };
}`,K=`// Place Stop Loss Hook
// Places a stop loss order for your current position at a specified percentage below/above entry

function useHotkeyHandler() {
  const { useActiveSymbol, useActiveAccount, usePositions, useTicker } = api.hooks;
  const [activeSymbol] = useActiveSymbol();
  const [activeAccount] = useActiveAccount();
  const positions = usePositions({ account: activeAccount, symbol: activeSymbol });
  const ticker = useTicker(activeSymbol, activeAccount);

  return async () => {
    // Find the current position
    const position = positions.find((p) => p.symbol === activeSymbol && p.contracts !== 0);

    if (!position) {
      api.toast.warning('No position to protect with stop loss');
      return;
    }

    if (!ticker) {
      api.toast.error('No ticker data available');
      return;
    }

    // Configuration - adjust these values as needed
    const stopLossPercent = 2; // 2% stop loss distance from entry
    const useMarkPrice = true; // Use mark price for trigger (safer)

    // Calculate stop loss price based on position side
    const entryPrice = position.entryPrice || ticker.last;
    let stopPrice;

    if (position.side === api.constants.PositionSide.Long) {
      // For long position, stop loss is below entry
      stopPrice = entryPrice * (1 - stopLossPercent / 100);
    } else {
      // For short position, stop loss is above entry
      stopPrice = entryPrice * (1 + stopLossPercent / 100);
    }

    // Round to appropriate tick size
    const market = api.utils.getMarket(activeSymbol, activeAccount);
    if (market?.precision?.price) {
      stopPrice = api.utils.math.adjust(stopPrice, market.precision.price);
    }

    // Determine order side (opposite of position side)
    const orderSide =
      position.side === api.constants.PositionSide.Long ? api.constants.OrderSide.Sell : api.constants.OrderSide.Buy;

    // Use the position's native size
    const amount = Math.abs(position.extra?.contractsNative || position.contracts);

    // Place stop loss order
    // Note: All stop orders are reduce-only (close on trigger) and market orders
    try {
      await api.orders.placeStopLossOrder(activeSymbol, activeAccount, orderSide, {
        price: stopPrice,
        amount: amount,
        triggerType: useMarkPrice
          ? api.constants.OrderStopTriggerType.MarkPrice
          : api.constants.OrderStopTriggerType.LastPrice,
      });
      
      const currentPnL = position.unrealizedPnl || 0;
      const potentialLoss = position.notional * (stopLossPercent / 100);

      api.toast.success(
        \`Stop loss placed at $\${stopPrice.toFixed(2)} (\${stopLossPercent}% from entry)\\n\` +
          \`Max loss: $\${potentialLoss.toFixed(2)} | Current PnL: $\${currentPnL.toFixed(2)}\`,
      );
    } catch (error) {
      api.toast.error(error instanceof Error ? error.message : 'Failed to place stop loss order');
    }
  };
}`,Q=`// Set Breakeven Stop Hook
// Moves your stop loss to the position's break-even price — your entry,
// adjusted by what the position has already banked and paid in fees. This is
// the same number the chart draws its B/E line at, read from the app rather
// than recomputed here.

function useHotkeyHandler() {
  const { useActiveSymbol, useActiveAccount, usePositions, useOrders } = api.hooks;
  const [activeSymbol] = useActiveSymbol();
  const [activeAccount] = useActiveAccount();
  const positions = usePositions({ account: activeAccount, symbol: activeSymbol });
  const orders = useOrders({ account: activeAccount, symbol: activeSymbol });

  return async () => {
    // Find the current position
    const position = positions.find((p) => p.symbol === activeSymbol && p.contracts !== 0);

    if (!position) {
      api.toast.warning('No position to set breakeven for');
      return;
    }

    const entryPrice = position.entryPrice;
    if (!entryPrice) {
      api.toast.error('Unable to determine entry price');
      return;
    }

    // Break-even comes from the app, not from a guess made here. This used to
    // be entry * (1 +/- 0.1%), which is a stand-in for fees and disagrees with
    // the B/E line the chart draws. \`getBreakevenPrice\` is the same function
    // that line uses: entry adjusted by what the position has actually banked
    // and paid.
    const historicalPos = api.utils.getHistoricalPosition(activeAccount, activeSymbol, position.side);
    let breakevenPrice = historicalPos ? api.utils.getBreakevenPrice(historicalPos) : entryPrice;

    // The history pipeline may not have seen this position yet, in which case
    // entry is the honest answer rather than a fabricated buffer.
    if (!Number.isFinite(breakevenPrice) || breakevenPrice <= 0) {
      breakevenPrice = entryPrice;
    }


    // Round to appropriate tick size
    const market = api.utils.getMarket(activeSymbol, activeAccount);
    if (market?.precision?.price) {
      breakevenPrice = api.utils.math.adjust(breakevenPrice, market.precision.price);
    }

    // Gated AFTER rounding, and on the same reference this order triggers
    // against (MarkPrice, below). Rounding to the tick can move break-even
    // across the mark it was just cleared against — 99.999 becomes 100.00
    // against a mark of 100.00 — so checking first would clear a price that
    // then changes.
    //
    // This replaced a \`profitPercent < 0.5\` gate, which was standing in for
    // "enough profit to clear the 0.1% fee buffer" that no longer exists. The
    // margin it kept is deliberately retained: a stop a hair under the mark is
    // tripped by noise, so break-even has to clear it by a little, not just
    // be on the right side of it.
    const ticker = api.utils.getTicker(activeSymbol, activeAccount);
    // \`||\` rather than \`??\`: \`Ticker.mark\` is not optional and is 0 on venues
    // that do not publish one, so \`??\` would keep the 0 and skip this check
    // entirely — on exactly the venues it matters for.
    const mark = ticker?.mark || ticker?.last;
    const isLong = position.side === api.constants.PositionSide.Long;
    const minDistance = mark ? mark * 0.0005 : 0;

    if (mark && (isLong ? breakevenPrice >= mark - minDistance : breakevenPrice <= mark + minDistance)) {
      api.toast.warning(
        \`Break-even (\${breakevenPrice}) is too close to the market (\${mark}) — the stop would trigger immediately.\`,
      );
      return;
    }

    // Cancelled only once the price is known to be usable. Doing this earlier
    // meant a refusal below left the position with its old stop cancelled and
    // no replacement — unprotected, which is worse than doing nothing.
    const existingStops = orders.filter(
      (order) =>
        order.type === api.constants.OrderType.StopLoss &&
        order.side !==
          (position.side === api.constants.PositionSide.Long
            ? api.constants.OrderSide.Buy
            : api.constants.OrderSide.Sell),
    );

    if (existingStops.length > 0) {
      await api.orders.cancelOrders(activeAccount, existingStops);
      api.log.info(\`Cancelled \${existingStops.length} existing stop orders\`);
    }

    // Determine order side (opposite of position side)
    const orderSide =
      position.side === api.constants.PositionSide.Long ? api.constants.OrderSide.Sell : api.constants.OrderSide.Buy;

    // Use the position's native size
    const amount = Math.abs(position.extra?.contractsNative || position.contracts);

    // Place breakeven stop loss
    // Note: All stop orders are reduce-only (close on trigger) and market orders
    try {
      await api.orders.placeStopLossOrder(activeSymbol, activeAccount, orderSide, {
        price: breakevenPrice,
        amount: amount,
        triggerType: api.constants.OrderStopTriggerType.MarkPrice,
      });
      
      api.toast.success(\`✅ Breakeven stop set at $\${breakevenPrice.toFixed(2)}\`);
    } catch (error) {
      api.toast.error(error instanceof Error ? error.message : 'Failed to set breakeven stop');
    }
  };
}`;var X=e.i(98757);let J=`// Show Positions Hook
// Shows a summary of all open positions

function useHotkeyHandler() {
  const { useActiveAccount, usePositions } = api.hooks;
  const [activeAccount] = useActiveAccount();
  const positions = usePositions({ account: activeAccount });

  return () => {
    const openPositions = positions.filter((p) => p.contracts !== 0);

    if (openPositions.length === 0) {
      api.toast.info('No open positions');
      return;
    }

    // Calculate totals
    const totalPnL = openPositions.reduce((sum, p) => sum + (p.unrealizedPnl || 0), 0);
    const totalNotional = openPositions.reduce((sum, p) => sum + Math.abs(p.notional), 0);

    // Sort by PnL
    const sortedPositions = [...openPositions].sort((a, b) => (b.unrealizedPnl || 0) - (a.unrealizedPnl || 0));

    const positionLines = sortedPositions.map((p) => {
      const pnlPercent = ((p.unrealizedPnl || 0) / Math.abs(p.notional)) * 100;
      const pnlColor = p.unrealizedPnl >= 0 ? '🟢' : '🔴';

      return \`\${pnlColor} \${p.symbol}: \${p.side} \${api.utils.formatLarge(Math.abs(p.notional))} (\${pnlPercent >= 0 ? '+' : ''}\${pnlPercent.toFixed(1)}%)\`;
    });

    const summary = [
      \`📊 Open Positions: \${openPositions.length}\`,
      \`💰 Total Notional: \${api.utils.formatCurrency(totalNotional)}\`,
      \`📈 Total PnL: \${totalPnL >= 0 ? '+' : ''}\${api.utils.formatCurrency(totalPnL)}\`,
      '',
      ...positionLines,
    ].join('\\n');

    // Show for longer duration since there's more info
    api.toast.info(summary, { autoClose: 8000 });
  };
}`,Z=`// Switch Symbol Hook
// Quick switch between predefined symbols

function useHotkeyHandler() {
  const { useActiveSymbol, useActiveAccount } = api.hooks;
  const [currentSymbol, setActiveSymbol] = useActiveSymbol();

  // Configure your favorite symbols here
  const favoriteSymbols = ['BTC-USDT', 'ETH-USDT', 'SOL-USDT'];

  // Track current index with state
  const [symbolIndex, setSymbolIndex] = React.useState(() => {
    const idx = favoriteSymbols.indexOf(currentSymbol);
    return idx >= 0 ? idx : 0;
  });

  return () => {
    // Cycle to next symbol
    const nextIndex = (symbolIndex + 1) % favoriteSymbols.length;
    const targetSymbol = favoriteSymbols[nextIndex];

    setActiveSymbol(targetSymbol);
    setSymbolIndex(nextIndex);

    // Note: We can't use hooks conditionally or with dynamic values
    // Just show the switch confirmation
    api.toast.success(\`Switched to \${targetSymbol}\`);
  };
}`,ee=`// Click to Log Price
// Shows the clicked price in a toast notification

function useHotkeyHandler() {
  const { toast } = api;

  return async (price?: number, symbol?: string, account?: string) => {
    if (price !== undefined) {
      toast.info(\`Clicked price: $\${price.toFixed(2)} on \${symbol || 'unknown'}\`);
    } else {
      toast.error('No price provided');
    }
  };
}`,et=`// Click to Place Limit Order
// Places a limit order at the clicked price

function useHotkeyHandler() {
  const { toast, orders, utils } = api;

  return async (price?: number, symbol?: string, account?: string) => {
    try {
      if (price === undefined) {
        toast.error('No price clicked');
        return;
      }

      if (!symbol || !account) {
        toast.error('No symbol or account provided');
        return;
      }

      const ticker = utils.getTicker(symbol, account);

      if (!ticker) {
        toast.error('Ticker data not available');
        return;
      }

      // Get mid price to determine side
      const midPrice = utils.getBBOMid(ticker);
      if (!midPrice) {
        toast.error('Cannot determine market mid price');
        return;
      }

      // Buy if clicked below mid, sell if above
      const side = price <= midPrice ? api.constants.OrderSide.Buy : api.constants.OrderSide.Sell;

      // Set a reasonable order size (you can customize this)
      const notionalSize = 100; // $100 USD
      const nativeSize = utils.convertNotionalToNative(notionalSize, symbol, account, price);

      // Place the limit order
      try {
        await orders.placeLimitOrder(symbol, account, side, {
          price: price,
          amount: nativeSize,
          timeInForce: api.constants.OrderTimeInForce.PostOnly,
        });
        toast.success(\`\${side === 'buy' ? 'Buy' : 'Sell'} limit order placed at $\${price.toFixed(2)}\`);
      } catch (error) {
        console.error('Failed to place limit order:', error);
        toast.error(\`Failed to place order: \${error instanceof Error ? error.message : 'Unknown error'}\`);
      }
    } catch (error: any) {
      toast.error(\`Error: \${error.message || 'Unknown error'}\`);
    }
  };
}`,en=`// DOM Quick Limit at Price
//
// Places a post-only limit at the price you interacted with on the DOM
// (Depth-of-Market) module. Direction is decided by which side of the book
// the price is on relative to the current mid.
//
// In the hotkey editor:
//   Trigger     = DOM (or Both, if you also want a keyboard combo)
//   DOM Event   = Right click, Middle click, Wheel up/down — your call
//   Side        = Bid / Ask / Either, depending on which rows should arm it
//
// The callback receives (price, symbol, account) — the side filter at
// registration time decides which clicks reach this code; the code itself
// is unaware of bid vs ask.

function useHotkeyHandler() {
  const { toast, orders, utils } = api;

  return async (price?: number, symbol?: string, account?: string) => {
    if (price === undefined) {
      toast.error('No price clicked');
      return;
    }
    if (!symbol || !account) {
      toast.error('No symbol or account provided');
      return;
    }

    const ticker = utils.getTicker(symbol, account);
    if (!ticker) {
      toast.error('Ticker data not available');
      return;
    }

    const midPrice = utils.getBBOMid(ticker);
    if (!midPrice) {
      toast.error('Cannot determine market mid price');
      return;
    }

    const side = price <= midPrice ? api.constants.OrderSide.Buy : api.constants.OrderSide.Sell;
    const notionalSize = 100; // $100 USD — change to taste.
    const nativeSize = utils.convertNotionalToNative(notionalSize, symbol, account, price);

    try {
      await orders.placeLimitOrder(symbol, account, side, {
        price,
        amount: nativeSize,
        timeInForce: api.constants.OrderTimeInForce.PostOnly,
      });
      toast.success(\`\${side === 'buy' ? 'Buy' : 'Sell'} limit placed at $\${price.toFixed(2)}\`);
    } catch (error) {
      toast.error(\`Failed to place order: \${error instanceof Error ? error.message : 'Unknown error'}\`);
    }
  };
}`,eo=`// Click to Set Stop Loss
// Places a stop loss order at the clicked price for existing positions

function useHotkeyHandler() {
  const { toast, orders, exchange } = api;

  return async (price?: number, symbol?: string, account?: string) => {
    try {
      if (price === undefined) {
        toast.error('No price clicked');
        return;
      }

      if (!symbol || !account) {
        toast.error('No symbol or account provided');
        return;
      }

      // Get current position
      const positions = exchange.getPositions({
        account: account,
        symbol: symbol,
      });

      if (!positions || positions.length === 0) {
        toast.warning(\`No position found for \${symbol}\`);
        return;
      }

      const position = positions[0];
      const positionSide = position.side;

      // Stop loss side is opposite of position side
      const stopSide =
        positionSide === 'long'
          ? api.constants.OrderSide.Sell
          : api.constants.OrderSide.Buy;

      // Validate stop price
      const isValidStop =
        positionSide === 'long'
          ? price < position.entryPrice
          : price > position.entryPrice;

      if (!isValidStop) {
        toast.warning(
          \`Stop price must be \${positionSide === 'long' ? 'below' : 'above'} entry price ($\${position.entryPrice.toFixed(
            2,
          )})\`,
        );
        return;
      }

      // Place stop loss order
      try {
        await orders.placeStopLossOrder(symbol, account, stopSide, {
          price: price,
          amount: Math.abs(position.contracts),
        });

        const loss =
          positionSide === 'long'
            ? ((price - position.entryPrice) / position.entryPrice) * 100
            : ((position.entryPrice - price) / position.entryPrice) * 100;

        toast.success(\`Stop loss set at $\${price.toFixed(2)} (\${loss.toFixed(2)}% loss)\`);
      } catch (error) {
        console.error('Failed to place stop loss:', error);
        toast.error(\`Failed to place stop loss: \${error instanceof Error ? error.message : 'Unknown error'}\`);
      }
    } catch (error: any) {
      toast.error(\`Error: \${error.message || 'Unknown error'}\`);
    }
  };
}`,ea={marketBuy:{name:"Market Buy",description:"Place a market buy order with configured size",code:W,category:"Trading"},marketSell:{name:"Market Sell",description:"Place a market sell order with configured size",code:Y,category:"Trading"},quickSize:{name:"Quick Size Adjustment",description:"Quickly adjust order size based on account balance percentage",code:B,category:"Trading"},limitAtBid:{name:"Limit Buy at Bid",description:"Place a limit buy order at the current bid price",code:G,category:"Trading"},limitAtAsk:{name:"Limit Sell at Ask",description:"Place a limit sell order at the current ask price",code:q,category:"Trading"},cancelAll:{name:"Cancel All Orders",description:"Cancel all open orders for the current symbol",code:z,category:"Order Management"},cancelBuys:{name:"Cancel Buy Orders",description:"Cancel only buy orders for the current symbol",code:j,category:"Order Management"},cancelSells:{name:"Cancel Sell Orders",description:"Cancel only sell orders for the current symbol",code:U,category:"Order Management"},placeStopLoss:{name:"Place Stop Loss",description:"Place a stop loss order for your current position",code:K,category:"Position Management"},setBreakeven:{name:"Set Breakeven Stop",description:"Place a stop order at your position breakeven price",code:Q,category:"Position Management"},closePosition:{name:"Close Position",description:"Close the current position for the active symbol",code:H,category:"Position Management"},flattenAll:{name:"Flatten All Positions",description:"Close all positions across all symbols",code:$,category:"Position Management"},showBalance:{name:"Show Balance",description:"Display account balance and available margin",code:X.showBalanceCode,category:"Navigation"},showPositions:{name:"Show Positions",description:"Display all open positions with PnL",code:J,category:"Navigation"},switchSymbol:{name:"Switch Symbol",description:"Cycle through favorite symbols",code:Z,category:"Navigation"},quickScalp:{name:"Quick Scalp",description:"Advanced scalping with quick entry/exit",code:D,category:"Advanced"},navigationHistory:{name:"Navigation History",description:"Navigate through symbol history",code:V,category:"Advanced"}},er={clickPriceLog:{name:"Log Clicked Price",description:"Shows the clicked price in a toast notification",code:ee,category:"Click Actions"},clickLimitOrder:{name:"Click Limit Order",description:"Place limit order at clicked price (buy below mid, sell above)",code:et,category:"Click Actions"},clickStopLoss:{name:"Click Stop Loss",description:"Set stop loss at clicked price for existing positions",code:eo,category:"Click Actions"},domQuickBuy:{name:"DOM Quick Limit at Price",description:"Place a post-only limit at the price you click / right-click / wheel on the DOM module",code:en,category:"Click Actions"}};var ei=e.i(97111),es=e.i(135458),el=e.i(820185);let ed=`/* Make the custom module area impossible to miss */
.custom-module-container {
  position: relative !important;
  outline: 6px dashed #ff00aa !important;
  box-shadow: 0 0 0 6px rgba(255, 0, 170, 0.2) inset, 0 0 24px #ff00aa !important;
  background: repeating-linear-gradient(
    45deg,
    rgba(255, 255, 0, 0.12) 0 20px,
    rgba(0, 0, 0, 0) 20px 40px
  ) !important;
}

/* Loud banner so you know CSS is active */
.custom-module-container::before {
  content: 'CUSTOM CSS ACTIVE';
  display: block;
  position: sticky;
  top: 0;
  left: 0;
  right: 0;
  background: #ff4d4f;
  color: #fff;
  padding: 8px 10px;
  font-weight: 700;
  text-align: center;
  z-index: 9999;
}

/* Make everything inside larger */
.custom-module-container * {
  font-size: 110% !important;
}

/* Ant Design bits often used by the basic template */
.custom-module-container .ant-card {
  border: 3px solid #ff00aa !important;
}
.custom-module-container .ant-btn {
  background: #722ed1 !important;
  color: #fff !important;
  border: none !important;
}`;var ec=e.i(221857),eu=e.i(148077),em=e.i(968673),ep=e.i(317396);let ey=`/**
 * MONACO TYPES GENERATED FILE
 * ===========================
 * 
 * This file is AUTO-GENERATED from safe-cex/src/types.ts and ModuleAPI.types.ts
 * DO NOT EDIT THIS FILE MANUALLY - your changes will be lost!
 * 
 * To regenerate this file:
 * 1. Make changes to safe-cex/src/types.ts or ModuleAPI.types.ts
 * 2. Run: npm run generate:monaco-types (or yarn generate:monaco-types)
 * 
 * Type precedence:
 * - ModuleAPI.types.ts types override safe-cex types with the same name
 * - Essential types from safe-cex are automatically included
 * - Custom types can be added in ModuleAPI.types.ts
 * 
 * This file provides type definitions for the Monaco editor IntelliSense.
 * 
 * Related files:
 * - safe-cex/src/types.ts: Core exchange types (imported automatically)
 * - ModuleAPI.types.ts: Module API types and overrides (EDIT THIS)
 * - generateMonacoTypes.ts: Script that generates this file
 * - MonacoCodeEditor.tsx: Consumes these types for editor IntelliSense
 */

// Essential types from @schizoterminal/safe-cex
export type ExchangeName =
  | 'apexomni'
  | 'asterdex'
  | 'backpack'
  | 'binance'
  | 'binancespot'
  | 'binancepm'
  | 'bingx'
  | 'bitget'
  | 'bitgetinverse'
  | 'bitgetusdc'
  | 'bitrue'
  | 'bitunix'
  | 'blofin'
  | 'breakoutprop'
  | 'bybit'
  | 'bybitdemo'
  | 'bybitinverse'
  | 'bybitspot'
  | 'hyrotrader'
  | 'coinbase'
  | 'coinbasespot'
  | 'cryptocom'
  | 'grvt'
  | 'hyperliquid'
  | 'hyperliquidspot'
  | 'lighter'
  | 'lighter-robinhood'
  | 'mexc'
  | 'okx'
  | 'okxdemo'
  | 'okxeu'
  | 'okxeudemo'
  | 'paradex'
  | 'phemex'
  | 'polymarket'
  | 'kodiakfi'
  | 'mode'
  | 'salsadex'
  | 'schizoterminal-dex'
  | 'what'
  | 'weex'
  | 'woo'
  | 'woofi'
  | 'kucoin'
  | 'kucoinspot'
  | 'kraken'
  | 'krakenspot';
export type ExchangeOptions = {
  readonly key: string;
  readonly secret: string;
  readonly passphrase?: string;

  readonly secondary_key?: string;
  readonly secondary_secret?: string;
  readonly secondary_passphrase?: string;

  // Proxy URL for the secondary (read-only) key's transport. Lets reads route
  // through a separate cheap fleet while writes stay on the primary transport.
  // Undefined = secondary client keeps the primary/default transport.
  readonly secondaryProxyUrl?: string;

  // AsterDEX Web3 authentication
  readonly auth?: {
    userAddress?: string;
    signerAddress?: string;
    privateKey?: string;
  };

  // Paradex Ethereum authentication (private key stored in key field)
  readonly paradexAddress?: string;
  readonly subkeyAddress?: string;

  // GRVT authentication (Ethereum address for order signing, must be tagged to API key)
  readonly grvtSignerAddress?: string;
  readonly grvtTradingAccountId?: string;

  readonly starkPrivateKey?: string;
  readonly vault?: string;
  readonly applicationId?: string;
  readonly apiKeyIndex?: string;
  /**
   * Which Hyperliquid builder wallet this account routes through, and the rate
   * it charges — \`feeTenthsBps\` is tenths of a basis point, so 10 is 1bp.
   *
   * Absent means the historical default (\`getBuilderAddress\` +
   * \`SCHIZO_TERMINAL_BUILDER_FEE\`), which is what every caller took before this
   * existed. Resolve it through \`resolveHyperliquidBuilder\` rather than reading
   * the field, so the fallback is defined in exactly one place.
   *
   * **The address and the rate travel together and must never be mixed.** A
   * user approves a specific (builder, max rate) pair, so sending one builder's
   * address with another's rate is an order Hyperliquid rejects.
   */
  readonly hyperliquidBuilder?: {
    readonly address: string;
    readonly feeTenthsBps: number;
  };
  readonly testnet?: boolean;
  /** See \`ExchangeAccountConfig.enableSpotMarkets\`. Default off. */
  readonly enableSpotMarkets?: boolean;
  /** Bybit Brazil accounts require this site id on REST and WS upgrade requests. */
  readonly bybitSiteId?: 'BRA_BTL';
  readonly publicDataOnly?: boolean;
  readonly privateOnly?: boolean;
  readonly schizoterminalProxy?: boolean;
  // tunnel (http over websocket)
  readonly schizoterminalTunnel?: boolean;
  readonly schizoterminalWsRoute?: boolean;
  readonly overrideProxyUrl?: string;
  readonly proxyRegion?: string;
  readonly omniKeySeed?: string;
  readonly subaccount?: string;
  readonly orderlyExchangeId?: string;
  readonly tuning?: {
    readonly activeTickerSymbols?: string[];
    readonly calculateUpnlFromRealtimeLastPrice?: boolean;
    readonly dataUpdateThrottleMultiplier?: number;
    readonly skipRendersWhenWindowIsHidden?: boolean;
    readonly consoleLogging?: boolean;
  };
  readonly extra?: {
    tickInterval?: number;
    recvWindow?: number;
    // Optional AsterDEX REST API version override.
    asterdexApiVersion?: 'v1' | 'v3';
    // Optional Aster Code builder attribution overrides.
    // Aster accepts one feeRate per order; maker/taker fields are SchizoTerminal placement policy.
    asterBuilderAddress?: string;
    asterBuilderFeeRateMaker?: string;
    asterBuilderFeeRateTaker?: string;
    // Lighter builder/integrator fee mode.
    lighterBuilderFeeMode?: 'dynamic' | 'static';
    // Optional override for Lighter integrator account index.
    lighterIntegratorAccountIndex?: string;
    // Lighter TP/SL allowed execution slippage, as a percentage from trigger price.
    lighterStopSlippagePct?: number;
    /**
     * KuCoin broker attribution config.
     *
     * Browser builds may supply this from NEXT_PUBLIC_KUCOIN_FUTURES_BROKER_*
     * or NEXT_PUBLIC_KUCOIN_SPOT_BROKER_* env vars when product policy permits
     * sending signed broker attribution from the client runtime.
     */
    kucoinBroker?: {
      readonly partner: string;
      readonly brokerKey: string;
      readonly brokerName: string;
      readonly verify?: boolean;
    };
  };

  /** Delegates request signing to a signer outside this exchange runtime. */
  readonly remoteSigner?: RemoteSigner;

  /**
   * Overrides the runtime's registered transport (\`setDefaultTransport\`) for this
   * in-process instance. Never set it where options cross a worker or wire boundary:
   * a function does not survive structuredClone, and exchange-server drops it.
   */
  readonly transport?: TransportProvider;

  /**
   * Stands in for \`secret\`: receives the exact bytes the exchange would HMAC and
   * returns the signature value, plus any headers to add to the same request.
   * Bybit and Binance: REST only, so the private websocket is not connected.
   * Paradex: signs the auth and order typed data, and \`key\` is the subkey public key.
   */
  readonly payloadSigner?: PayloadSigner;

  /**
   * When true, exchange-independent post-processors run client-side instead of server-side.
   * Only exchange-dependent post-processors (MessageHandlerStats, ChaserOrder) run on the server.
   */
  readonly hostedMode?: boolean;

  /**
   * External public data provider configuration.
   * When set, the exchange does not create its own public WebSocket connection.
   * Instead, it receives public data from a gateway or another in-process exchange.
   * When undefined, the exchange uses its direct public-data connection.
   */
  readonly externalPublicData?:
    | {
        /**
         * Type of external data provider
         * - 'websocket': Connect to a WebSocket gateway that fans out public data
         */
        type: 'websocket';

        /**
         * WebSocket URL of the public data gateway
         * Example: 'ws://public-data-gateway:8080'
         */
        url: string;

        /**
         * Exchange identifier used by the gateway to route messages
         * Example: 'bybit', 'binance'
         */
        exchangeId: string;

        /**
         * Optional authentication token for the gateway connection
         */
        authToken?: string;
      }
    | {
        /**
         * Type of external data provider
         * - 'in-process': Use another Exchange instance in the same process as the data source.
         *   The source exchange's store updates (tickers/markets) are forwarded to this exchange.
         *   Orderbook and candle subscriptions are delegated to the source's listen* methods.
         *
         * This enables sharing a single public-data exchange connection across N authenticated
         * instances (e.g., 100 Bybit accounts sharing one public WS connection).
         */
        type: 'in-process';

        /**
         * A running Exchange instance that provides public data.
         * Typically created via createPublicExchange() and started before being passed here.
         */
        source: PublicDataSource;
      };
};
export type CoinBalance = {
  base: string;
  amount: number;
  notional: number;
};
export type Balance = {
  readonly used: number;
  readonly free: number;
  readonly total: number;
  readonly upnl: number;
  readonly info?: any;
  readonly currencies?: { [currency: string]: Balance };
  readonly coins?: { [coin: string]: CoinBalance };
};
export type Market = {
  readonly id: string;
  readonly symbol: string;
  readonly prettySymbol?: string;
  readonly base: string;
  readonly quote: string;
  readonly active: boolean;
  readonly precision: {
    readonly amount: number;
    readonly price: number;
  };
  readonly limits: {
    readonly amount: {
      readonly min: number;
      readonly max: number;
    };
    readonly leverage: {
      readonly min: number;
      readonly max: number;
    };
  };
  readonly contractSize?: number;
  readonly isExpiring?: boolean;
  readonly isInverse?: boolean;
  readonly isSpot?: boolean;
  readonly isReadOnly?: boolean;
  readonly info?: any;
  readonly takerFee?: number;
  readonly makerFee?: number;
};
export type Ticker = {
  readonly id: string;
  readonly symbol: string;
  readonly bid: number;
  readonly ask: number;
  readonly last: number;
  /**
   * Derivatives metadata uses \`0\` when the venue does not publish the field,
   * including spot venues where the concept does not apply. Consumers must
   * not interpret zero as proof of a real zero funding rate, mark/index price,
   * funding time, or open-interest value.
   */
  readonly mark: number;
  readonly index: number;
  /**
   * Exchange-published midpoint when the venue exposes one separately
   * from \`(bid + ask) / 2\`. Hyperliquid publishes \`midPx\` directly
   * (and their \`bid\`/\`ask\` are impact-weighted, not L1 quotes), so
   * consumers who want the canonical mid should prefer this when
   * set and fall back to \`(bid + ask) / 2\` otherwise. Most exchanges
   * leave this unset.
   */
  readonly midPrice?: number;
  readonly percentage: number;
  readonly openInterest: number;
  readonly fundingRate: number;
  readonly fundingTime: number;
  readonly volume: number;
  readonly quoteVolume: number;
  readonly info?: any;
};
export enum OrderStatus {
  Open = 'open',
  Closed = 'closed',
  Canceled = 'canceled',

  // local statuses
  Creating = 'creating',
  Updating = 'updating',
  Canceling = 'canceling',
}
export enum OrderType {
  Market = 'market',
  Limit = 'limit',
  Conditional = 'conditional',
  StopLoss = 'stop_market',
  TakeProfit = 'take_profit_market',
  TrailingStopLoss = 'trailing_stop_market',
}
export enum OrderSide {
  Buy = 'buy',
  Sell = 'sell',
}
export enum OrderTimeInForce {
  GoodTillCancel = 'GoodTillCancel',
  ImmediateOrCancel = 'ImmediateOrCancel',
  FillOrKill = 'FillOrKill',
  PostOnly = 'PostOnly',
}
export enum OrderStopTriggerType {
  MarkPrice = 'mark_price',
  LastPrice = 'last_price',
  IndexPrice = 'index_price',
}
export enum OrderRejectReason {
  PostOnly = 'PostOnly',
  InsufficientBalance = 'InsufficientBalance',
  ReduceOnly = 'ReduceOnly',
}
export type Order = {
  readonly id: string;
  readonly parentId?: string;
  readonly status: OrderStatus;
  readonly symbol: string;
  readonly type: OrderType;
  readonly side: OrderSide;
  readonly price: number;
  readonly amount: number;
  readonly filled: number;
  // always in whole units of base for easy math elsewhere
  readonly remaining: number;
  readonly reduceOnly: boolean;
  readonly close?: boolean;
  readonly info?: any;
  readonly timeInForce?: OrderTimeInForce;
  readonly lastUpdate: number;
  readonly triggerType?: OrderStopTriggerType;
  readonly tpTriggerType?: OrderStopTriggerType;
  readonly slTriggerType?: OrderStopTriggerType;
  readonly takeProfit?: number;
  readonly stopLoss?: number;
  readonly extra?: {
    // actual remaining size in contracts considering contract size, inverse, quanto, etc
    readonly remainingNative?: number;
    // Cumulative filled size in the same unit accepted by this adapter's PlaceOrderOpts.amount.
    // This is not universally base or native.
    readonly filledInPlacementUnits?: number;
    readonly remainingNotional?: number;
    readonly conditionalOrderPrice?: number;
    readonly rejectReason?: OrderRejectReason;
    // Chaser-related fields
    readonly isFromChaser?: boolean;
    readonly chaserId?: string;
    readonly chaserAttempts?: number;
    readonly chaserMaxAttempts?: number;
  };
};
export enum PositionSide {
  Long = 'long',
  Short = 'short',
}
export enum PositionMode {
  Hedged = 'hedged',
  OneWay = 'oneway',
}
export enum MarginType {
  Isolated = 'isolated',
  Cross = 'cross',
}
export type Position = {
  readonly id: string;
  readonly symbol: string;
  readonly side: PositionSide;
  readonly entryPrice: number;
  readonly notional: number;
  readonly leverage: number;
  readonly marginType?: MarginType;
  readonly positionMode?: PositionMode;
  readonly unrealizedPnl: number;
  readonly realizedPnl?: number;
  // always in whole units of base for easy math elsewhere
  readonly contracts: number;
  readonly liquidationPrice: number;
  // absolute quote-currency margin allocated to the position, when the
  // exchange exposes it. Cross-margin positions may be reported as 0 by
  // some exchanges; mappers should fall back to notional/leverage in that
  // case if a meaningful number can be derived.
  readonly marginSize?: number;
  readonly info?: any;
  readonly extra?: {
    // actual size in contracts considering contract size, inverse, quanto, etc
    readonly contractsNative?: number;
    readonly unrealizedPnlNative?: number;
  };
  readonly lastUpdate?: number;
};
export type DisplayedPosition = Position & {
  readonly account: string;
  readonly ticker?: Ticker;
  readonly market?: Market;
  readonly balance?: Balance;
  readonly exchangeName?: string;
  readonly oneMinUpnl?: number;
  readonly fiveMinUpnl?: number;
  readonly hasActiveChaser?: boolean;
  readonly hasActiveTWAP?: boolean;
  readonly isFakePosition?: boolean;
  readonly chaserSize?: number;
  readonly hasFullStop?: boolean;
  readonly hasFullTP?: boolean;
};
export type HistoricalTrade = {
  readonly id?: string;
  readonly symbol: string;
  readonly orderId: string;
  readonly price: number;
  readonly qty: number;
  readonly quoteQty?: number;
  readonly realizedPnl?: number;
  readonly positionSide: PositionSide | 'both';
  readonly side: OrderSide;
  readonly buyer?: boolean;
  readonly maker?: boolean;
  readonly commission?: number;
  readonly commissionAsset?: string;
  readonly time: number;
};
export type HistoricalTradeOptions = {
  readonly symbol: string;
  readonly orderId?: string;
  readonly from?: number;
  readonly to?: number;
  readonly limit?: number;
  readonly fromId?: number;
  readonly accountName?: string;
};
export type SecondsTimeframe = '1s' | '5s' | '15s' | '30s';
export type Timeframe = '1m' | '3m' | '5m' | '15m' | '30m' | '1h' | '2h' | '4h' | '6h' | '12h' | '1d' | '1w';
export type ExtendedTimeframe = '3h' | '5h' | '7h' | '8h' | '9h' | '10h' | '11h' | '24h' | '2d' | '3d' | '1M';
export type AnyTimeframe = SecondsTimeframe | Timeframe | ExtendedTimeframe;
export type Candle = {
  readonly timestamp: number;
  readonly open: number;
  readonly high: number;
  readonly low: number;
  readonly close: number;
  readonly volume: number;
  readonly lastSide?: OrderSide;
};
export type Execution = {
  readonly id?: string;
  /** SECONDS, unlike \`HistoricalTrade.time\` which is milliseconds. */
  readonly timestamp: number;
  readonly symbol: string;
  readonly orderId?: string;
  readonly price: number;
  readonly qty: number;
  readonly side: OrderSide;
  readonly commission?: number;
  readonly commissionAsset?: string;
  /**
   * The position leg this fill belongs to, for hedge-mode accounts.
   *
   * Absent means the venue did not report one — NOT that the account is
   * one-way. Consumers that need a concrete leg default to \`'both'\`
   * themselves. Map a present value through \`normalizeExecutionPositionSide\`;
   * never pass a raw venue string, whose spellings include \`net\`, \`Merged\`,
   * \`BOTH\` and \`Close Long\`.
   */
  readonly positionSide?: PositionSide | 'both';
  /**
   * Venue-reported realized PnL for this fill, **GROSS of fees** — the fee is
   * \`commission\` on the same row and must not be netted twice.
   *
   * Every venue populating this today (binance \`realizedPnl\`, okx \`fillPnl\`,
   * blofin \`fillPnl\`, hyperliquid \`closedPnl\`, paradex \`realized_pnl\`) reports
   * gross. Bybit's closed-PnL figure is NET, so if this is ever populated from
   * that source it must be converted first — summing the two conventions
   * produces a residual exactly the size of the fee term and looks like a
   * mapper bug. Absent where unreported.
   */
  readonly realizedPnl?: number;
  readonly maker?: boolean;
  /**
   * What the VENUE says the integrator (us) earned on this fill — distinct from
   * \`commission\`, which is what the USER paid the exchange.
   *
   * Almost always absent: of the twelve venues we attach broker attribution to,
   * only hyperliquid reports it (\`builderFee\` on \`userFills\`). Everywhere else
   * our cut is COMPUTED from the fill — see SchizoTerminal's revenue attribution, outside this package — and this field
   * stays undefined. It is not a fallback for that computation; it is the only
   * thing the computation can be checked against, on the one venue that offers it.
   */
  readonly venueReportedRevenue?: number;
  readonly venueReportedRevenueAsset?: string;
};
export type PlaceOrderOpts = {
  readonly symbol: string;
  readonly type: OrderType;
  readonly side: OrderSide;
  readonly amount: number;
  readonly price?: number;
  readonly triggerPrice?: number;
  readonly stopLoss?: number;
  readonly takeProfit?: number;
  readonly reduceOnly?: boolean;
  readonly timeInForce?: OrderTimeInForce;
  readonly triggerType?: OrderStopTriggerType;
  readonly tpTriggerType?: OrderStopTriggerType;
  readonly slTriggerType?: OrderStopTriggerType;
  // Sent verbatim as the venue-native client order ID, or the order is rejected
  // before any write (see CLAUDE.md → "Client order ID contract").
  readonly clientOrderId?: string;
  readonly maxSlippagePct?: number;
  readonly close?: boolean;
};
export type UpdateOrderOpts = {
  readonly order: Order;
  readonly update: { readonly amount: number } | { readonly price: number };
};
export type OHLCVOptions = {
  readonly symbol: string;
  readonly interval: Timeframe;
  readonly from?: number;
  readonly to?: number;
  readonly limit?: number;
};
export type ExecutionsOptions = {
  readonly symbol?: string;
  readonly orderId?: string;
  readonly from?: number;
  readonly to?: number;
  readonly limit?: number;
};
export type OHLCVSOptions = {
  readonly symbols: string[];
  readonly interval: Timeframe;
  readonly from?: number;
  readonly to?: number;
  readonly limit?: number;
};
export type OrderFillEvent = Pick<Order, 'id' | 'amount' | 'price' | 'side' | 'symbol'> & {
  orderId?: string; // Order ID for tracking fills per order (used by chaser)
  realizedPnl?: number;
  fee?: number;
};
export type OrderBookOrders = {
  price: number;
  amount: number;
  total: number;
};
export type OrderBook = {
  bids: OrderBookOrders[];
  asks: OrderBookOrders[];
};
export type StoreDataLoaded = {
  readonly balance: boolean;
  readonly orders: boolean;
  readonly markets: boolean;
  readonly tickers: boolean;
  readonly positions: boolean;
};
export type StoreOptions = {
  //TODO: deprecate for positionMode
  readonly isHedged: boolean;
};
export type ActiveChaser = {
  id: string;
  symbol: string;
  size: number;
  side: OrderSide;
  maxAttempts: number;
  reduceOnly?: boolean;
  attempts: number;
  isStopped: boolean;
  stopReason: string;
  currentOrderIds?: string[];
  origin?: ChaserOrigin;
};
export type OrderRiskProfile = {
  isLookingLikeAFullStop?: boolean;
  orderPnl: number;
  totalRealizedPnl: number;
  rollingUnrealizedPnl: number;
  orderLinePosSide: PositionSide;
  positionSize: number;
  orderLineText?: string;
  fee?: number;
};
export type ActiveTWAP = TwapOptions & TwapState & Pick<TwapInstance, 'id'> & { symbol: string };
export type ClosedPnlEntry = {
  /**
   * REQUIRED, deliberately. Optional would mean a new producer that forgets it gets the
   * benefit of the doubt — and the whole lesson of this axis is that silent absence reads
   * as data rather than as an error. Make the compiler ask.
   */
  provenance: DataProvenance;
  symbol: string;
  notional: string | number;
  entryPrice: string | number;
  exitPrice: string | number;
  unrealizedPnl: string | number;
  side: string;
  fees: string | number;
  time: number;
  closedTime: number;
  account: string;
  contracts: string | number;
  leverage: number | string;
};
export type StoreData = {
  readonly latency: number;
  readonly balance: Balance;
  readonly markets: Market[];
  readonly tickers: Ticker[];
  readonly orders: Order[];
  readonly starkConfig?: {
    usdtConfig?: any;
    usdcConfig?: any;
    positionId?: any;
    takerFeePerToken?: any;
  };
  readonly zkLinkConfig?: {
    contractConfig?: any;
    l2Key?: any;
    ethereumAddress?: any;
    id?: any;
    spotAccount?: any;
    spotWallets?: any;
    contractAccount?: any;
    contractWallets?: any;
  };
  readonly userData?: any;
  readonly positions: Position[];
  readonly displayedPositions: DisplayedPosition[];
  readonly displayedMargin?: DisplayedMargin;
  readonly ordersRisk: { [orderId: string]: OrderRiskProfile[] };
  readonly activeChasers: ActiveChaser[];
  readonly activeTWAPs: ActiveTWAP[];
  readonly loaded: StoreDataLoaded;
  readonly options: StoreOptions;
  readonly updateIds: StoreUpdateIds;
  readonly messageHandlerStats?: Partial<Record<MessageHandlerStatsType, MessageHandlersStats>>;
  /**
   * Cumulative REST request counts for this exchange instance, by outcome.
   *
   * Rides the store for the same reason \`socketHealth\` does: safe-cex ships in
   * the OSS mirror and must not gain a dependency on any app's telemetry, so
   * the store is the only channel out. The consuming app diffs these against
   * its own last-sent snapshot and reports; the package only counts.
   *
   * Monotonic per exchange-instance lifetime, and deliberately NOT reset on
   * reconnect — a counter that resets is indistinguishable from one that never
   * moved, which is the failure this whole surface exists to avoid.
   */
  readonly requestStats?: RequestOutcomeCounts;
  readonly fetchedLeverage: Record<string, FetchedLeverage>;
  readonly socketHealth?: {
    publicHealthy: boolean;
    privateHealthy: boolean;
    publicInitialized: boolean;
    privateInitialized: boolean;
    publicLastMessage?: number;
    privateLastMessage?: number;
    /**
     * Reconnect diagnostics. All optional so every existing construction site
     * and the OSS-mirror slice keep compiling untouched.
     *
     * \`*CloseCode\` is the last WebSocket close code — the single most
     * diagnostic reconnect field (1006 network/middlebox, 1000 clean,
     * 4xxx app/auth). \`*CloseCountTotal\` is monotonic; \`*CloseStreak\` is the
     * streak-scoped counter that resets on healthy traffic, so it reads 0
     * after recovery and only the total survives.
     *
     * \`*ReconnectPaused\` is a boolean rather than a remaining-ms countdown on
     * purpose: a live countdown would mutate socketHealth on every watchdog
     * tick, manufacturing store deltas throughout a pause. It is also
     * clock-free, which matters because hosted exchange-server stamps these
     * on the server's clock.
     */
    publicCloseCode?: number;
    privateCloseCode?: number;
    publicCloseCountTotal?: number;
    privateCloseCountTotal?: number;
    publicCloseStreak?: number;
    privateCloseStreak?: number;
    publicReconnectPaused?: boolean;
    privateReconnectPaused?: boolean;
    /**
     * Optional exchange-specific private stream degradation reason. This covers
     * cases where the socket itself is alive but the authenticated account/order
     * stream is not delivering the data users depend on.
     */
    privateDegradedReason?: string;
  };
};
export type ExchangeAccount = {
  readonly userId: string;
  readonly subId?: string | null;
  readonly affiliateId?: string | null;
};

// Module API types and overrides
// Import specific lodash function types (not the whole library per project rules)
// Import UI-specific types from their source files

  Balance,
  Candle,
  DisplayedPosition,
  ExchangeName,
  Market,
  Order,
  Position,
  SecondsTimeframe,
  Ticker,
  Timeframe,
  UpdateOrderOpts,
} from '@schizoterminal/safe-cex/src/types';

/**
 * MODULE API TYPE DEFINITIONS (SOURCE OF TRUTH)
 * ============================================
 *
 * This file contains all TypeScript type definitions for the Custom Module API.
 * It is the SINGLE SOURCE OF TRUTH for all types in the module system.
 *
 * IMPORTANT: This file should be MANUALLY EDITED when:
 * 1. Adding new APIs, hooks, or components
 * 2. Changing method signatures or return types
 * 3. Adding new properties to existing interfaces
 *
 * After editing this file, you MUST:
 * 1. Run: npm run generate:monaco-types (or yarn generate:monaco-types)
 * 2. This will update monaco-types.generated.d.ts automatically
 * 3. Update /apps/web/public/ApiReference.md to reflect your changes
 *
 * Type System Flow:
 * 1. ModuleAPI.types.ts (this file) - Define types here
 * 2. generateMonacoTypes.ts script - Reads this file
 * 3. monaco-types.generated.d.ts - Auto-generated for Monaco
 * 4. MonacoCodeEditor.tsx - Loads generated types into editor
 *
 * Related files:
 * - ModuleAPI.ts: Runtime implementation (must match these types)
 * - monaco-types.generated.d.ts: Generated file (DO NOT EDIT)
 * - MonacoCodeEditor.tsx: Editor component that uses these types
 * - /apps/web/public/ApiReference.md: User-facing documentation (UPDATE THIS!)
 *
 * Note: The TODO below has been completed - we now have automatic generation
 */

// Global module exports - available to all custom modules
declare const global: any;

// Toast options type for react-toastify compatibility
export type ToastOptions = {
  autoClose?: number | false;
  position?: 'top-left' | 'top-right' | 'top-center' | 'bottom-left' | 'bottom-right' | 'bottom-center';
  hideProgressBar?: boolean;
  closeOnClick?: boolean;
  pauseOnHover?: boolean;
  draggable?: boolean;
  toastId?: string | number;
};

export type SchizoTerminalThemeCSSVar =
  | '--base-background'
  | '--card-background'
  | '--card-background-focused'
  | '--card-border'
  | '--card-text'
  | '--card-text2'
  | '--text-primary'
  | '--text-secondary'
  | '--text-tertiary'
  | '--border-color'
  | '--layout-background'
  | '--table-background'
  | '--table-border'
  | '--table-header'
  | '--table-header-text'
  | '--table-hover'
  | '--input-background'
  | '--input-border'
  | '--input-text'
  | '--tag-background'
  | '--tag-border'
  | '--tag-text'
  | '--buy-color'
  | '--sell-color'
  | '--buy-text-color'
  | '--sell-text-color'
  | '--link'
  | '--clickable-link'
  | '--primary-color'
  | '--success'
  | '--warning'
  | '--error'
  | '--info'
  | '--spacing-xs'
  | '--spacing-sm'
  | '--spacing-md'
  | '--spacing-base'
  | '--spacing-lg'
  | '--spacing-xl'
  | '--font-size-caption'
  | '--font-size-footnote'
  | '--font-size-label'
  | '--font-size-body'
  | '--font-size-h5'
  | '--font-size-h4'
  | '--font-size-h3'
  | '--font-size-h2'
  | '--font-size-h1'
  | '--font-weight-regular'
  | '--font-weight-medium'
  | '--font-weight-semibold'
  | '--font-weight-bold'
  | '--radius-xs'
  | '--radius-sm'
  | '--radius-md'
  | '--radius-base'
  | '--radius-lg'
  | '--radius-full';

export type SchizoTerminalThemeVar = \`var(\${SchizoTerminalThemeCSSVar})\`;

export interface ModuleThemeVars {
  /** Page/panel background behind cards and rows. */
  baseBackground: 'var(--base-background)';
  /** Standard SchizoTerminal card/panel surface. Prefer this over colors.neutral2. */
  cardBackground: 'var(--card-background)';
  cardBackgroundFocused: 'var(--card-background-focused)';
  cardBorder: 'var(--card-border)';
  cardText: 'var(--card-text)';
  cardTextMuted: 'var(--card-text2)';
  textPrimary: 'var(--text-primary)';
  textSecondary: 'var(--text-secondary)';
  textTertiary: 'var(--text-tertiary)';
  borderColor: 'var(--border-color)';
  layoutBackground: 'var(--layout-background)';
  tableBackground: 'var(--table-background)';
  tableBorder: 'var(--table-border)';
  tableHeader: 'var(--table-header)';
  tableHeaderText: 'var(--table-header-text)';
  tableHover: 'var(--table-hover)';
  inputBackground: 'var(--input-background)';
  inputBorder: 'var(--input-border)';
  inputText: 'var(--input-text)';
  tagBackground: 'var(--tag-background)';
  tagBorder: 'var(--tag-border)';
  tagText: 'var(--tag-text)';
  buyColor: 'var(--buy-color)';
  sellColor: 'var(--sell-color)';
  buyTextColor: 'var(--buy-text-color)';
  sellTextColor: 'var(--sell-text-color)';
  link: 'var(--link)';
  clickableLink: 'var(--clickable-link)';
  primaryColor: 'var(--primary-color)';
  success: 'var(--success)';
  warning: 'var(--warning)';
  error: 'var(--error)';
  info: 'var(--info)';
  spacingXs: 'var(--spacing-xs)';
  spacingSm: 'var(--spacing-sm)';
  spacingMd: 'var(--spacing-md)';
  spacingBase: 'var(--spacing-base)';
  spacingLg: 'var(--spacing-lg)';
  spacingXl: 'var(--spacing-xl)';
  fontSizeCaption: 'var(--font-size-caption)';
  fontSizeFootnote: 'var(--font-size-footnote)';
  fontSizeLabel: 'var(--font-size-label)';
  fontSizeBody: 'var(--font-size-body)';
  fontSizeH5: 'var(--font-size-h5)';
  fontSizeH4: 'var(--font-size-h4)';
  fontSizeH3: 'var(--font-size-h3)';
  fontSizeH2: 'var(--font-size-h2)';
  fontSizeH1: 'var(--font-size-h1)';
  fontWeightRegular: 'var(--font-weight-regular)';
  fontWeightMedium: 'var(--font-weight-medium)';
  fontWeightSemibold: 'var(--font-weight-semibold)';
  fontWeightBold: 'var(--font-weight-bold)';
  radiusXs: 'var(--radius-xs)';
  radiusSm: 'var(--radius-sm)';
  radiusMd: 'var(--radius-md)';
  radiusBase: 'var(--radius-base)';
  radiusLg: 'var(--radius-lg)';
  radiusFull: 'var(--radius-full)';
}

export interface ModuleThemeColors {
  /**
   * Clone-safe colour subset mirrored into the sandbox.
   *
   * Prefer \`theme.vars\` for UI chrome. \`theme.colors\` exists for data colours
   * and legacy modules, and only the fields named here are part of the contract.
   * Other fields may be absent in the iframe; write fallback code for optional
   * reads instead of reaching for host-internal theme members.
   */
  buyColor: string;
  sellColor: string;
  buyTextColor: string;
  sellTextColor: string;
  buyColorContrast?: string;
  sellColorContrast?: string;
  foreground: string;
  foregroundTransparent?: string;
  background: string;
  layoutBackground: string;
  link: string;
  clickable: string;
  brightenLink: string;
  primary1: string;
  primary2: string;
  secondary1: string;
  secondary2: string;
  warning: string;
  error: string;
  success: string;
  info: string;
  white: string;
  darkGray: string;
  buttonGray: string;
  baseColors: {
    foreground: string;
    background: string;
    primary1: string;
    primary2: string;
    white: string;
    text1: string;
    text2: string;
    orderside1: string;
    orderside2: string;
    secondary1: string;
    secondary2: string;
    gray: string;
    button: string;
    tertiary: string;
  };
  card: {
    background: string;
    backgroundFocused?: string;
    border: string;
    text: string;
    text2: string;
    text3?: string;
    headerText?: string;
    hover?: string;
  };
  table: {
    background: string;
    border: string;
    header: string;
    headerText?: string;
    hover: string;
    zebra: string;
  };
  input?: {
    background: string;
    border: string;
    text: string;
  };
  orderSizeButtons?: {
    text: string;
    background: string;
    hoverBorder: string;
  };
  /** @deprecated Ant neutral ramp, not the active app surface. Use theme.vars.cardBackground/baseBackground. */
  neutral1: string;
  /** @deprecated Ant neutral ramp, not the active app surface. Use theme.vars.cardBackground/baseBackground. */
  neutral2: string;
  /** @deprecated Ant neutral ramp, not the active app surface. Use theme.vars.cardBackground/baseBackground. */
  neutral3: string;
  neutral4: string;
  neutral5: string;
  neutral6: string;
  neutral7: string;
  neutral8: string;
  neutral9: string;
  neutral10: string;
  neutral11: string;
  neutral12: string;
  buySellScale?: any;
  /** Other keys are not contractual in the sandbox and may be undefined. */
  [key: string]: any;
}

export interface ModuleTheme {
  algo: 'dark' | 'light';
  /**
   * SchizoTerminal CSS custom-property values for module surfaces.
   *
   * Prefer these for backgrounds, borders, text, typography and spacing. They
   * are strings like \`var(--card-background)\`, which resolve inside the
   * sandbox iframe and follow the user's active theme:
   *
   * \`\`\`tsx
   * const theme = api.hooks.useTheme();
   * return <div style={{
   *   background: theme.vars.cardBackground,
   *   color: theme.vars.textPrimary,
   *   border: \`1px solid \${theme.vars.borderColor}\`,
   *   padding: theme.vars.spacingSm,
   * }} />;
   * \`\`\`
   *
   * \`colors.neutral1/2/3\` are the Ant Design neutral palette and can be light
   * even in a dark SchizoTerminal theme. Do not use them for app chrome.
   *
   * \`theme.colors\` is a clone-safe subset, not the host's full theme object.
   * Missing optional colour fields behave as absent data. Use fallbacks for
   * fields not explicitly named in \`ModuleThemeColors\`.
   */
  vars: ModuleThemeVars;
  colors: ModuleThemeColors;
}

// Module-friendly version of PlaceOrderOpts that uses string literals instead of enums
export type PlaceOrderOptions = {
  /**
   * NOT accepted when the module sandbox is on, except on
   * \`placeStopLossOrder\` where it disambiguates a stop from a take-profit.
   *
   * The order path spreads these options over the values it computed itself,
   * AFTER the order-size and fat-finger checks have run against those values —
   * so \`type\` here skips the fat-finger check, and \`side\` places an order the
   * user's own limits were never applied to. Pass \`side\` as the third
   * argument. Both still work on the \`eval\` path, which has no gate at all.
   */
  readonly type?: OrderType;
  /** See \`type\` — NOT accepted when the sandbox is on. Pass it as the third
   *  argument to the verb instead. */
  readonly side?: OrderSide;
  readonly amount: number;
  readonly price?: number;
  readonly reduceOnly?: boolean;
  readonly stopLoss?: number;
  readonly takeProfit?: number;
  readonly timeInForce?: 'GoodTillCancel' | 'ImmediateOrCancel' | 'FillOrKill' | 'PostOnly';
  readonly triggerType?: 'mark_price' | 'last_price' | 'index_price';
  readonly tpTriggerType?: 'mark_price' | 'last_price' | 'index_price';
  readonly slTriggerType?: 'mark_price' | 'last_price' | 'index_price';
  /** Bybit linear/inverse book-priced limit order. Do not combine with price or attached protection. */
  readonly bybitBbo?: {
    readonly sideType: 'Queue' | 'Counterparty';
    readonly level: 1 | 2 | 3 | 4 | 5;
  };
  /** Bybit plain market-order slippage tolerance in integer ticks (1..10000). */
  readonly bybitSlippageToleranceTicks?: number;
};

export type StopOrderOptions = {
  /**
   * Accepted in the sandbox, unlike on the other verbs, because
   * \`createStopLossOrder\` derives the type from the trigger price against the
   * mark and that derivation can be undecidable — this is how a module says
   * whether it meant a stop-loss or a take-profit.
   */
  readonly type?: OrderType;
  /** NOT accepted when the module sandbox is on: it is spread over the \`side\`
   *  the host computed, after the size and fat-finger checks ran against that
   *  value. Pass it as the third argument to the verb. */
  readonly side?: OrderSide;
  readonly amount?: number;
  readonly price?: number;
  readonly timeInForce?: 'GoodTillCancel' | 'ImmediateOrCancel' | 'FillOrKill' | 'PostOnly';
  readonly triggerType?: 'mark_price' | 'last_price' | 'index_price';
};

// Re-export all types from safe-cex
export type {
  Balance,
  ExchangeName,
  Market,
  Order,
  OrderTimeInForce,
  Position,
  Ticker,
} from '@schizoterminal/safe-cex/src/types';

// Define string literal types for code generation
type OrderSide = 'buy' | 'sell';
type PositionSide = 'long' | 'short';
type OrderStatus = 'open' | 'closed' | 'canceled' | 'creating' | 'updating' | 'canceling';
type OrderType = 'market' | 'limit' | 'stop_market' | 'take_profit_market' | 'trailing_stop_market';

// OpenOrder is Order with account
type OpenOrder = Order & { account: string };

// Component prop types
interface ColoredNumberProps {
  children: React.ReactNode;
  value: number;
}

interface ButtonWithConfirmProps extends ButtonProps {
  popConfirmProps?: any;
}

interface AccountProps {
  name: string;
}

interface SymbolDisplayProps {
  accountName: string;
  symbol: string;
  children: React.ReactNode;
  side?: OrderSide | PositionSide;
  style?: React.CSSProperties;
  readOnly?: boolean;
}

interface ExchangeIconProps {
  exchange: ExchangeName;
  accountName?: string;
  style?: React.CSSProperties;
  width?: number;
  height?: number;
  className?: string;
  inlineSpan?: boolean;
  color?: boolean;
}

interface FastTableProps<T = any> {
  dataSource: T[];
  columns: any[];
  rowKey?: string | ((record: T, index: number) => string);
  className?: string;
  style?: React.CSSProperties;
  loading?: boolean;
  size?: 'small' | 'middle' | 'large';
  [key: string]: any; // Allow any additional antd Table props
}

interface FastOrSimpleTableProps<T = any> extends FastTableProps<T> {
  threshold?: number;
}

interface BlueTabsProps {
  activeKey: string;
  setActiveKey: (key: string) => void;
  items: {
    key: string;
    label: string;
    children: React.ReactNode;
    minWidth?: number;
    'data-testid'?: string;
  }[];
  height?: number;
  width?: number;
  extraHeight?: number;
}

interface SizeInputProps {
  size: number;
  setSize: (size: number) => void;
  price?: number;
  activeSymbol: string;
  activeAccount: string;
  disabled?: boolean;
}

interface PriceInputProps {
  price: number;
  setPriceCallback: (price: number | null) => void;
  onFocus?: (e: FocusEvent) => void;
  title?: string;
  disabled?: boolean;
  trackEnabled?: boolean;
  activeSymbol: string;
  activeAccount: string;
  suffix?: React.ReactNode;
  style?: React.CSSProperties;
}

interface OrderSizeButtonsProps {
  prevSize: number;
  setSize: (size: number) => void;
  activeAccount: string;
  activeSymbol: string;
  disabled?: boolean;
  price?: number;
}

interface QuickOrderButtonProps {
  offset: number;
  side: OrderSide;
  type: 'offer' | 'take';
  size: number;
  postOnly?: boolean;
  reduceOnly: boolean;
  activeSymbol: string;
  activeAccount: string;
  disabled?: boolean;
}

interface PostReduceOptionsProps {
  hidePost?: boolean;
  hideReduce?: boolean;
  post?: boolean;
  reduce: boolean;
  setPostCallback?: (e: boolean) => void;
  setReduceCallback?: (e: boolean) => void;
  disablePost?: boolean;
  disabledReduce?: boolean;
  showClose?: boolean;
  close?: boolean;
  setCloseCallback?: (e: boolean) => void;
}

export interface ModuleAPI {
  version: string;
  React: typeof import('react');

  // Translation hook
  useTranslation: () => ReturnType<typeof import('react-i18next').useTranslation>;

  // Global state management (for global module)
  createGlobalState?: <T>(name: string, initialValue: T) => [T, (value: T | ((prev: T) => T)) => void];
  getGlobalState?: <T = any>(name?: string) => T;

  // UI components
  // Note: UI components are available in host eval and sandbox runtimes. Sandbox
  // CSP still constrains network/media behavior such as Upload actions and
  // external Image URLs.
  // Component types are marked as 'any' due to complexity in browser editor.
  ui: {
    // Layout Components
    /**
     * Grid row for responsive layout
     *
     * Common props:
     * - gutter: number | [number, number] - Spacing between columns
     * - align: 'top' | 'middle' | 'bottom' - Vertical alignment
     * - justify: 'start' | 'end' | 'center' | 'space-around' | 'space-between' - Horizontal alignment
     * - wrap: boolean - Auto wrap columns
     */
    Row: any;
    /**
     * Grid column for responsive layout
     *
     * Common props:
     * - span: number (0-24) - Column width
     * - offset: number - Column offset
     * - xs, sm, md, lg, xl, xxl: number | object - Responsive settings
     * - push/pull: number - Column order
     */
    Col: any;
    /**
     * Spacing container for consistent gaps
     *
     * Common props:
     * - size: number | 'small' | 'middle' | 'large' - Gap size
     * - direction: 'horizontal' | 'vertical' - Layout direction
     * - align: 'start' | 'end' | 'center' | 'baseline' - Alignment
     * - wrap: boolean - Auto wrap items
     */
    Space: any;
    /**
     * Divider line for content separation
     *
     * Common props:
     * - type: 'horizontal' | 'vertical' - Divider direction
     * - dashed: boolean - Dashed line style
     * - orientation: 'left' | 'right' | 'center' - Title position
     * - children: React.ReactNode - Text to display in divider
     */
    Divider: any;

    /**
     * Flex layout component
     * Lightweight flexbox layout helper
     */
    Flex: any;

    // Navigation Components
    /**
     * Navigation menu
     *
     * Common props:
     * - mode: 'horizontal' | 'vertical' | 'inline' - Menu type
     * - selectedKeys: string[] - Selected menu items
     * - defaultSelectedKeys: string[] - Initially selected items
     * - items: MenuItem[] - Menu items configuration
     * - onClick: (e) => void - Click handler
     * - theme: 'light' | 'dark' - Menu theme
     */
    Menu: any;
    /**
     * Breadcrumb navigation
     *
     * Common props:
     * - items: Array<{title: string, href?: string}> - Breadcrumb items
     * - separator: string | React.ReactNode - Custom separator
     */
    Breadcrumb: any;
    /**
     * Dropdown menu overlay
     *
     * Common props:
     * - menu: {items: MenuItem[]} - Dropdown menu items
     * - placement: 'bottom' | 'top' | 'bottomLeft' | 'bottomRight' | 'topLeft' | 'topRight' - Position
     * - trigger: ['click'] | ['hover'] | ['contextMenu'] - Trigger mode
     * - children: React.ReactNode - Trigger element
     */
    Dropdown: any;
    /**
     * Pagination for data tables
     *
     * Common props:
     * - current: number - Current page
     * - total: number - Total items
     * - pageSize: number - Items per page
     * - onChange: (page, pageSize) => void - Page change handler
     * - showSizeChanger: boolean - Show page size selector
     * - showQuickJumper: boolean - Show quick jump input
     */
    Pagination: any;
    /**
     * Steps/wizard navigation
     *
     * Common props:
     * - current: number - Current step index
     * - items: Array<{title: string, description?: string}> - Step items
     * - direction: 'horizontal' | 'vertical' - Layout direction
     * - status: 'wait' | 'process' | 'finish' | 'error' - Current step status
     */
    Steps: any;

    // Data Entry Components
    /**
     * Auto-complete input
     *
     * Common props:
     * - value: string - Input value
     * - options: Array<{value: string, label: string}> - Dropdown options
     * - onSelect: (value) => void - Selection handler
     * - onChange: (value) => void - Change handler
     * - placeholder: string - Placeholder text
     * - allowClear: boolean - Show clear button
     */
    AutoComplete: any;
    /**
     * Button component
     *
     * Common props:
     * - type: 'primary' | 'default' | 'dashed' | 'text' | 'link' - Button type
     * - size: 'small' | 'middle' | 'large' - Button size
     * - danger: boolean - Red danger button
     * - disabled: boolean - Disabled state
     * - loading: boolean - Loading state
     * - icon: React.ReactNode - Button icon
     * - onClick: (e) => void - Click handler
     * - htmlType: 'submit' | 'button' | 'reset' - HTML button type
     */
    Button: any;
    /**
     * Cascading selector
     *
     * Common props:
     * - options: CascaderOption[] - Tree data
     * - value: string[] - Selected value path
     * - onChange: (value, selectedOptions) => void - Change handler
     * - placeholder: string - Placeholder text
     * - showSearch: boolean - Enable search
     */
    Cascader: any;
    /**
     * Checkbox input
     *
     * Common props:
     * - checked: boolean - Checked state
     * - onChange: (e) => void - Change handler
     * - disabled: boolean - Disabled state
     * - children: React.ReactNode - Checkbox label
     * For Checkbox.Group:
     * - options: Array<{label: string, value: string}> - Checkbox options
     * - value: string[] - Selected values
     */
    Checkbox: any;
    /**
     * Date picker
     *
     * Common props:
     * - value: moment | null - Selected date
     * - onChange: (date, dateString) => void - Change handler
     * - format: string - Date format (e.g., 'YYYY-MM-DD')
     * - picker: 'date' | 'week' | 'month' | 'quarter' | 'year' - Picker type
     * - showTime: boolean | object - Show time selector
     * - disabled: boolean - Disabled state
     */
    DatePicker: any;
    /**
     * Form container
     *
     * Common props:
     * - form: FormInstance - Form instance from Form.useForm()
     * - onFinish: (values) => void - Submit handler
     * - onValuesChange: (changed, all) => void - Value change handler
     * - layout: 'horizontal' | 'vertical' | 'inline' - Form layout
     * - labelCol: {span: number} - Label column layout
     * - wrapperCol: {span: number} - Control column layout
     * For Form.Item:
     * - name: string - Field name
     * - label: string - Field label
     * - rules: ValidationRule[] - Validation rules
     */
    Form: any;
    /**
     * Text input
     *
     * Common props:
     * - value: string - Input value
     * - onChange: (e) => void - Change handler
     * - placeholder: string - Placeholder text
     * - disabled: boolean - Disabled state
     * - size: 'small' | 'middle' | 'large' - Input size
     * - prefix: React.ReactNode - Prefix icon/text
     * - suffix: React.ReactNode - Suffix icon/text
     * - allowClear: boolean - Show clear button
     * - maxLength: number - Max character length
     */
    Input: any;
    /**
     * Number input
     *
     * Common props:
     * - value: number - Input value
     * - onChange: (value) => void - Change handler
     * - min: number - Minimum value
     * - max: number - Maximum value
     * - step: number - Step increment
     * - precision: number - Decimal precision
     * - disabled: boolean - Disabled state
     * - formatter: (value) => string - Display formatter
     * - parser: (string) => number - Input parser
     */
    InputNumber: any;
    /**
     * Mentions/@ input
     *
     * Common props:
     * - value: string - Input value
     * - onChange: (text) => void - Change handler
     * - options: Array<{value: string, label: string}> - Mention options
     * - prefix: string | string[] - Trigger prefix (default '@')
     */
    Mentions: any;
    /**
     * Radio button
     *
     * Common props:
     * - checked: boolean - Checked state
     * - value: any - Radio value
     * - onChange: (e) => void - Change handler
     * For Radio.Group:
     * - value: any - Selected value
     * - options: Array<{label: string, value: any}> - Radio options
     * - buttonStyle: 'outline' | 'solid' - Button style (for Radio.Button)
     */
    Radio: any;
    /**
     * Star rating
     *
     * Common props:
     * - value: number - Rating value
     * - onChange: (value) => void - Change handler
     * - count: number - Star count (default 5)
     * - allowHalf: boolean - Allow half stars
     * - disabled: boolean - Disabled state
     * - allowClear: boolean - Allow clear rating
     */
    Rate: any;
    /**
     * Select dropdown
     *
     * Common props:
     * - value: any - Selected value
     * - onChange: (value, option) => void - Change handler
     * - options: Array<{label: string, value: any}> - Select options
     * - placeholder: string - Placeholder text
     * - mode: 'multiple' | 'tags' - Selection mode
     * - allowClear: boolean - Show clear button
     * - showSearch: boolean - Enable search
     * - disabled: boolean - Disabled state
     */
    Select: any;
    /**
     * Slider input
     *
     * Common props:
     * - value: number | [number, number] - Slider value
     * - onChange: (value) => void - Change handler
     * - min: number - Minimum value
     * - max: number - Maximum value
     * - step: number - Step increment
     * - marks: object - Tick marks
     * - range: boolean - Range selection
     * - disabled: boolean - Disabled state
     */
    Slider: any;
    /**
     * Toggle switch
     *
     * Common props:
     * - checked: boolean - Checked state
     * - onChange: (checked) => void - Change handler
     * - checkedChildren: React.ReactNode - Content when checked
     * - unCheckedChildren: React.ReactNode - Content when unchecked
     * - disabled: boolean - Disabled state
     * - size: 'default' | 'small' - Switch size
     */
    Switch: any;
    /**
     * Time picker
     *
     * Common props:
     * - value: moment | null - Selected time
     * - onChange: (time, timeString) => void - Change handler
     * - format: string - Time format (e.g., 'HH:mm:ss')
     * - hourStep: number - Hour step
     * - minuteStep: number - Minute step
     * - secondStep: number - Second step
     * - disabled: boolean - Disabled state
     */
    TimePicker: any;
    /**
     * Transfer list
     *
     * Common props:
     * - dataSource: Array<{key: string, title: string}> - Data items
     * - targetKeys: string[] - Keys of items in right column
     * - onChange: (targetKeys, direction, moveKeys) => void - Transfer handler
     * - render: (item) => string - Item render function
     * - titles: [string, string] - Column titles
     */
    Transfer: any;
    /**
     * Tree select
     *
     * Common props:
     * - value: any - Selected value
     * - onChange: (value, label, extra) => void - Change handler
     * - treeData: TreeNode[] - Tree data
     * - placeholder: string - Placeholder text
     * - multiple: boolean - Multiple selection
     * - treeCheckable: boolean - Show checkboxes
     * - showSearch: boolean - Enable search
     */
    TreeSelect: any;
    /**
     * File upload
     *
     * Common props:
     * - fileList: UploadFile[] - File list
     * - onChange: (info) => void - Change handler
     * - beforeUpload: (file) => boolean | Promise - Upload validation
     * - action: string - Upload URL
     * - accept: string - Accepted file types
     * - multiple: boolean - Multiple file selection
     * - listType: 'text' | 'picture' | 'picture-card' - List type
     */
    Upload: any;

    // Data Display Components
    /**
     * User avatar
     *
     * Common props:
     * - src: string - Image source
     * - icon: React.ReactNode - Icon element
     * - size: number | 'small' | 'default' | 'large' - Avatar size
     * - shape: 'circle' | 'square' - Avatar shape
     * - children: React.ReactNode - Letter avatar
     */
    Avatar: any;
    /**
     * Badge count/status
     *
     * Common props:
     * - count: number - Badge count
     * - dot: boolean - Show dot only
     * - status: 'success' | 'processing' | 'default' | 'error' | 'warning' - Status dot
     * - text: string - Status text
     * - showZero: boolean - Show when count is 0
     * - overflowCount: number - Max count to display
     */
    Badge: any;
    /**
     * Calendar view
     *
     * Common props:
     * - value: moment - Selected date
     * - onChange: (date) => void - Date change handler
     * - fullscreen: boolean - Full screen display
     * - mode: 'month' | 'year' - Display mode
     */
    Calendar: any;
    /**
     * Content card
     *
     * Common props:
     * - title: React.ReactNode - Card title
     * - extra: React.ReactNode - Extra content in header
     * - bordered: boolean - Show border
     * - size: 'default' | 'small' - Card size
     * - loading: boolean - Loading state
     * - hoverable: boolean - Hover effect
     * - actions: React.ReactNode[] - Card actions
     */
    Card: any;
    /**
     * Carousel slider
     *
     * Common props:
     * - autoplay: boolean - Auto play
     * - dots: boolean - Show dots
     * - effect: 'scrollx' | 'fade' - Transition effect
     * - beforeChange: (from, to) => void - Before slide change
     * - afterChange: (current) => void - After slide change
     */
    Carousel: any;
    /**
     * Collapsible panels
     *
     * Common props:
     * - activeKey: string | string[] - Active panel keys
     * - onChange: (key) => void - Panel change handler
     * - accordion: boolean - Accordion mode (only one panel open)
     * - items: Array<{key: string, label: string, children: ReactNode}> - Panel items
     */
    Collapse: any;
    /**
     * Descriptions list
     *
     * Common props:
     * - title: React.ReactNode - Title
     * - items: DescriptionsItem[] - Description items
     * - bordered: boolean - Show border
     * - column: number - Number of columns
     * - size: 'default' | 'middle' | 'small' - Size
     * - layout: 'horizontal' | 'vertical' - Layout
     */
    Descriptions: any;
    /**
     * Empty state
     *
     * Common props:
     * - description: React.ReactNode - Description text
     * - image: React.ReactNode - Custom image
     * - children: React.ReactNode - Content below description
     */
    Empty: any;
    /**
     * Image display
     *
     * Common props:
     * - src: string - Image source
     * - alt: string - Alt text
     * - width: number | string - Image width
     * - height: number | string - Image height
     * - preview: boolean | PreviewProps - Preview config
     * - fallback: string - Fallback image
     */
    Image: any;
    /**
     * List view
     *
     * Common props:
     * - dataSource: any[] - Data array
     * - renderItem: (item, index) => ReactNode - Item renderer
     * - loading: boolean - Loading state
     * - pagination: PaginationProps | false - Pagination config
     * - grid: {gutter: number, column: number} - Grid layout
     * - itemLayout: 'horizontal' | 'vertical' - Item layout
     */
    List: any;
    /**
     * Popover overlay
     *
     * Common props:
     * - content: React.ReactNode - Popover content
     * - title: React.ReactNode - Popover title
     * - trigger: 'hover' | 'focus' | 'click' - Trigger mode
     * - placement: string - Popover placement
     * - visible: boolean - Controlled visibility
     * - children: React.ReactNode - Trigger element
     */
    Popover: any;
    /**
     * QR Code generator
     *
     * Common props:
     * - value: string - QR code content
     * - size: number - QR code size
     * - color: string - QR code color
     * - bgColor: string - Background color
     * - icon: string - Center icon URL
     * - errorLevel: 'L' | 'M' | 'Q' | 'H' - Error correction level
     */
    QRCode: any;
    /**
     * Segmented control
     *
     * Common props:
     * - value: string | number - Selected value
     * - onChange: (value) => void - Change handler
     * - options: Array<string | {label: string, value: string}> - Options
     * - disabled: boolean - Disabled state
     * - size: 'small' | 'middle' | 'large' - Size
     */
    Segmented: any;
    /**
     * Statistics display
     *
     * Common props:
     * - title: React.ReactNode - Title
     * - value: React.ReactNode - Statistic value
     * - prefix: React.ReactNode - Prefix
     * - suffix: React.ReactNode - Suffix
     * - precision: number - Decimal precision
     * - valueStyle: React.CSSProperties - Value styles
     */
    Statistic: any;
    /**
     * Data table
     *
     * Common props:
     * - dataSource: any[] - Data array
     * - columns: ColumnType[] - Column config
     * - rowKey: string | (record) => string - Row key
     * - pagination: PaginationProps | false - Pagination
     * - loading: boolean - Loading state
     * - rowSelection: RowSelectionType - Row selection config
     * - scroll: {x?: number, y?: number} - Scroll config
     * - size: 'default' | 'middle' | 'small' - Table size
     */
    Table: any;
    /**
     * Tabbed panels
     *
     * Common props:
     * - activeKey: string - Active tab key
     * - onChange: (key) => void - Tab change handler
     * - items: Array<{key: string, label: string, children: ReactNode}> - Tab items
     * - type: 'line' | 'card' | 'editable-card' - Tab type
     * - tabPosition: 'top' | 'right' | 'bottom' | 'left' - Tab position
     */
    Tabs: any;
    /**
     * Colored tag
     *
     * Common props:
     * - color: string - Tag color
     * - closable: boolean - Show close button
     * - onClose: (e) => void - Close handler
     * - children: React.ReactNode - Tag content
     */
    Tag: any;
    /**
     * Timeline
     *
     * Common props:
     * - items: Array<{children: ReactNode, color?: string}> - Timeline items
     * - mode: 'left' | 'alternate' | 'right' - Timeline mode
     * - pending: React.ReactNode | boolean - Pending item
     */
    Timeline: any;
    /**
     * Tooltip overlay
     *
     * Common props:
     * - title: React.ReactNode - Tooltip content
     * - placement: string - Tooltip placement
     * - trigger: 'hover' | 'focus' | 'click' - Trigger mode
     * - visible: boolean - Controlled visibility
     * - children: React.ReactNode - Trigger element
     */
    Tooltip: any;
    /**
     * Tree view
     *
     * Common props:
     * - treeData: TreeNode[] - Tree data
     * - onSelect: (selectedKeys, info) => void - Selection handler
     * - onCheck: (checkedKeys, info) => void - Check handler
     * - checkable: boolean - Show checkboxes
     * - expandedKeys: string[] - Expanded node keys
     * - selectedKeys: string[] - Selected node keys
     */
    Tree: any;

    // Feedback Components
    /**
     * Alert message
     *
     * Common props:
     * - message: React.ReactNode - Alert message
     * - description: React.ReactNode - Alert description
     * - type: 'success' | 'info' | 'warning' | 'error' - Alert type
     * - closable: boolean - Show close button
     * - showIcon: boolean - Show icon
     * - onClose: (e) => void - Close handler
     */
    Alert: any;
    /**
     * Drawer panel
     *
     * Common props:
     * - open: boolean - Visibility
     * - onClose: (e) => void - Close handler
     * - title: React.ReactNode - Drawer title
     * - placement: 'top' | 'right' | 'bottom' | 'left' - Placement
     * - width: number | string - Drawer width (for left/right)
     * - height: number | string - Drawer height (for top/bottom)
     * - children: React.ReactNode - Drawer content
     */
    Drawer: any;
    /**
     * Message notification (global)
     *
     * Methods:
     * - message.success(content, duration?, onClose?)
     * - message.error(content, duration?, onClose?)
     * - message.info(content, duration?, onClose?)
     * - message.warning(content, duration?, onClose?)
     * - message.loading(content, duration?, onClose?)
     */
    message: any;
    /**
     * Modal dialog
     *
     * Common props:
     * - open: boolean - Visibility
     * - onOk: (e) => void - OK handler
     * - onCancel: (e) => void - Cancel handler
     * - title: React.ReactNode - Modal title
     * - footer: React.ReactNode | null - Footer content
     * - width: number | string - Modal width
     * - okText: string - OK button text
     * - cancelText: string - Cancel button text
     * - children: React.ReactNode - Modal content
     */
    Modal: any;
    /**
     * Notification box (global)
     *
     * Methods:
     * - notification.success({message, description, duration, ...})
     * - notification.error({message, description, duration, ...})
     * - notification.info({message, description, duration, ...})
     * - notification.warning({message, description, duration, ...})
     */
    notification: any;
    /**
     * Confirmation dialog
     *
     * Common props:
     * - title: React.ReactNode - Confirm message
     * - onConfirm: (e) => void - Confirm handler
     * - onCancel: (e) => void - Cancel handler
     * - okText: string - OK button text
     * - cancelText: string - Cancel button text
     * - children: React.ReactNode - Trigger element
     */
    Popconfirm: any;
    /**
     * Progress indicator
     *
     * Common props:
     * - percent: number - Progress percentage
     * - type: 'line' | 'circle' | 'dashboard' - Progress type
     * - status: 'success' | 'exception' | 'normal' | 'active' - Status
     * - showInfo: boolean - Show progress info
     * - strokeColor: string | object - Progress color
     * - size: 'default' | 'small' - Progress size
     */
    Progress: any;
    /**
     * Result page
     *
     * Common props:
     * - status: 'success' | 'error' | 'info' | 'warning' | '403' | '404' | '500' - Result status
     * - title: React.ReactNode - Title
     * - subTitle: React.ReactNode - Subtitle
     * - extra: React.ReactNode - Extra content
     * - icon: React.ReactNode - Custom icon
     */
    Result: any;
    /**
     * Loading skeleton
     *
     * Common props:
     * - loading: boolean - Loading state
     * - active: boolean - Show animation
     * - avatar: boolean | SkeletonAvatarProps - Show avatar
     * - paragraph: boolean | SkeletonParagraphProps - Show paragraph
     * - title: boolean | SkeletonTitleProps - Show title
     * - children: React.ReactNode - Content to show when not loading
     */
    Skeleton: any;
    /**
     * Loading spinner
     *
     * Common props:
     * - spinning: boolean - Spinning state
     * - size: 'small' | 'default' | 'large' - Spinner size
     * - tip: React.ReactNode - Loading text
     * - delay: number - Delay before showing
     * - children: React.ReactNode - Content to wrap
     */
    Spin: any;

    // Other Components
    /**
     * Fixed position element
     *
     * Common props:
     * - offsetTop: number - Offset from top when fixed
     * - offsetBottom: number - Offset from bottom when fixed
     * - target: () => HTMLElement - Container element
     * - onChange: (affixed) => void - Affix state change handler
     * - children: React.ReactNode - Content to affix
     */
    Affix: any;
    /**
     * Application wrapper
     *
     * Common props:
     * - message: MessageInstance - Message API instance
     * - notification: NotificationInstance - Notification API instance
     * - children: React.ReactNode - App content
     */
    App: any;
    /**
     * Global configuration provider
     *
     * Common props:
     * - theme: ThemeConfig - Theme configuration
     * - locale: Locale - Language locale
     * - componentSize: 'small' | 'middle' | 'large' - Global size
     * - children: React.ReactNode - App content
     */
    ConfigProvider: any;
    /**
     * Floating action button
     *
     * Common props:
     * - icon: React.ReactNode - Button icon
     * - type: 'primary' | 'default' - Button type
     * - shape: 'circle' | 'square' - Button shape
     * - onClick: () => void - Click handler
     * - tooltip: React.ReactNode - Tooltip content
     */
    FloatButton: any;
    /**
     * Watermark overlay
     *
     * Common props:
     * - content: string | string[] - Watermark text
     * - rotate: number - Rotation angle
     * - zIndex: number - Layer index
     * - font: WatermarkFont - Font settings
     * - gap: [number, number] - Gap between watermarks
     * - children: React.ReactNode - Content to watermark
     */
    Watermark: any;

    /**
     * Typography components
     *
     * Components:
     * - Typography.Title - Heading (h1-h5)
     * - Typography.Text - Body text
     * - Typography.Paragraph - Paragraph
     * - Typography.Link - Link text
     *
     * Common props:
     * - copyable: boolean | CopyConfig - Enable copy
     * - editable: boolean | EditConfig - Enable edit
     * - ellipsis: boolean | EllipsisConfig - Text ellipsis
     * - mark: boolean - Marked style
     * - code: boolean - Code style
     * - strong: boolean - Bold text
     * - type: 'secondary' | 'success' | 'warning' | 'danger' - Text type
     */
    Typography: any;

    /**
     * Layout components
     *
     * Components:
     * - Layout - Container
     * - Layout.Header - Header area
     * - Layout.Content - Main content area
     * - Layout.Footer - Footer area
     * - Layout.Sider - Sidebar
     *
     * Sider props:
     * - collapsed: boolean - Collapsed state
     * - collapsible: boolean - Allow collapse
     * - onCollapse: (collapsed) => void - Collapse handler
     * - width: number | string - Sider width
     * - trigger: React.ReactNode | null - Custom trigger
     */
    Layout: any;
  };

  /**
   * Full Ant Design library (lazy-loaded via dynamic import)
   *
   * @deprecated Use api.ui for better performance. This is kept for backwards compatibility.
   *
   * This provides access to ALL antd components. The antd bundle is loaded as a
   * separate chunk only when first accessed, keeping initial bundle size small.
   * Components are wrapped in lazy loaders that handle the async loading automatically.
   *
   * @example
   * // Just use it directly - loading is handled automatically
   * const MyComponent = () => {
   *   return <api.antd.DatePicker onChange={(date) => console.log(date)} />;
   * };
   *
   * See https://ant.design/components/overview for full documentation.
   */
  antd: any;

  hooks: {
    // Hooks that match the actual implementation
    useRerenderEveryXSeconds: (seconds: number) => number;
    useTheme: () => ModuleTheme;
    usePrivacyMode: () => (value: string, suffix?: string) => string;
    useAppSettings: () => AppSettingsType;
    useDevMode: () => boolean;
    useCountdown: (seconds: number, enabled?: boolean) => [number, () => void];
    useExchangeLoaded: (account?: string, symbol?: string) => number;
    useExchangesLoaded: () => {
      exchangesLoaded: { [key: string]: boolean };
    };
    usePrevious: <T>(val: T, initVal?: T) => T;
    useMarketsLoaded: (accountName?: string) => boolean;
    useActiveExchangeObject: (accountName?: string) => any | null;

    // Custom hooks specific to ModuleAPI with different signatures
    useMarket: (symbol?: string, accountName?: string) => Market | null;
    useActiveAccount: () => [string, (account: string) => void];
    useActiveSymbol: () => [string, (symbol: string) => void];
    useSelectedExchangeName: (accountName?: string) => string | null;
    useActiveAccounts: () => string[];
    usePositions: (options?: { account?: string; symbol?: string }) => DisplayedPosition[];
    useOrders: (options?: { account?: string; symbol?: string; type?: OrderType; status?: OrderStatus }) => Order[];
    useOrderbook: (symbol?: string, accountName?: string) => OrderBookUpdate | null;
    /**
     * Historical candles for a symbol, with the forming candle kept live.
     *
     * Use this instead of fetching an exchange's kline endpoint directly — a
     * browser cannot call those APIs cross-origin, and a module that reaches
     * the network can only run on the device it was written on.
     *
     * Returns a status object rather than a bare array because the first
     * render has no data yet: check \`loading\` before treating an empty
     * \`candles\` as "no candles".
     *
     * @param options.symbol     defaults to the active symbol
     * @param options.timeframe  defaults to '1m'
     * @param options.limit      how many candles, 1–1000, defaults to 200
     * @param options.accountName defaults to the active account
     * @param options.live       keep the forming candle updating, default true
     */
    useCandles: (options?: {
      symbol?: string;
      timeframe?: Timeframe;
      limit?: number;
      accountName?: string;
      live?: boolean;
    }) => { candles: Candle[]; loading: boolean; error: string | null };

    /**
     * News items from the app's own feed workers, newest first.
     *
     * Use this rather than connecting to a news provider yourself — the app
     * already runs those clients, and a module that opens its own WebSocket
     * can only run on the device it was written on.
     *
     * Every item carries a \`source\`. Omit \`source\` for the merged feed across
     * all of them (capped at 50 by the app), or name one to read that feed on
     * its own.
     *
     * @param options.source one of 'phoenixnews' | 'treenews' | 'tealnews' | 'arkham'
     * @param options.limit  1–200, defaults to 50
     */
    useNews: (options?: { source?: 'phoenixnews' | 'treenews' | 'tealnews' | 'arkham'; limit?: number }) => NewsItem[];
    useTicker: (symbol?: string, accountName?: string) => Ticker | null;
    useMarkets: (accountName?: string) => Market[];
    useTickers: (accountName?: string) => Ticker[];
    useBalance: (accountName?: string) => {
      /** Total balance (free + used) */
      total: number;
      /** Available balance for trading */
      free: number;
      /** Balance currently in use (in orders/positions) */
      used: number;
      /** Unrealized P&L */
      upnl: number;
    };
    useCombinedBalance: () => {
      total: number;
      free: number;
      used: number;
      upnl: number;
      longExposure: number;
      shortExposure: number;
      totalNotional: number;
      currencies: Record<string, { free: number; total: number; upnl: number; used: number }>;
    };
  };

  data: {
    sortBy: <T>(arr: T[], key: keyof T, desc?: boolean) => T[];
    groupBy: <T>(arr: T[], key: keyof T) => Record<string, T[]>;
    sum: (arr: number[]) => number;
    average: (arr: number[]) => number;
    median: (arr: number[]) => number;
    unique: <T>(arr: T[]) => T[];
    chunk: <T>(arr: T[], size: number) => T[][];
  };

  utils: {
    getActiveAccounts: () => string[];

    // Currency utilities from safe-cex
    currencyUtils: {
      BTC_SIG_DIGITS: number;
      USD_SIG_DIGITS: number;
      DEFAULT_SIG_DIGITS: number;
      DEFAULT_AMOUNT_PRECISION: number;
      DEFAULT_PRICE_PRECISION: number;
      isUsdLikeCurrency: (currency: string | undefined) => boolean;
      isBtcLikeCurrency: (currency: string | undefined) => boolean;
      isEquivalentCurrency: (currency1: string, currency2: string) => boolean;
      isBtcLikeSymbol: (symbol: string) => boolean;
      getCurrencySigDigits: (currency: string) => number;
      getCurrencyPrecision: (currency: string) => number;
    };

    /**
     * Get historical position for a given account, symbol and side
     */
    getHistoricalPosition: (
      accountName: string,
      symbol: string,
      side: 'long' | 'short',
    ) => HistoricalPosition | undefined;

    /**
     * Calculate the breakeven price for a historical position
     *
     * @param pos - Historical position with entry price, contracts, unrealized PnL, and fees
     * @returns The price at which the position would break even
     *
     * @example
     * \`\`\`ts
     * const historicalPos = getHistoricalPosition(account, symbol, side);
     * if (historicalPos) {
     *   const breakevenPrice = getBreakevenPrice(historicalPos);
     * }
     * \`\`\`
     */
    getBreakevenPrice: (pos: HistoricalPosition) => number;

    /**
     * Day.js date manipulation library
     *
     * @example
     * \`\`\`ts
     * dayjs().format('YYYY-MM-DD')
     * dayjs('2024-01-01').add(1, 'day')
     * dayjs().subtract(1, 'hour').toISOString()
     * \`\`\`
     */
    dayjs: typeof import('dayjs');

    /**
     * Mobile device detection flag
     *
     * @returns true if the current device is detected as mobile
     */
    isMobile: boolean;

    /**
     * Get metadata for a specific exchange
     *
     * @param exchangeName - The name of the exchange
     * @returns Exchange metadata including features, limits, and capabilities
     *
     * @example
     * \`\`\`ts
     * const metadata = getExchangeMetadata('binance');
     * if (metadata?.supportsInfinityStops) {
     *   // Exchange supports full stops with amount = 0
     * }
     * \`\`\`
     */
    getExchangeMetadata: (exchangeName: ExchangeName) => any | undefined;

    formatNumber: (value: number, decimals?: number) => string;
    formatCurrency: (value: number, currency?: string) => string;
    formatPercent: (value: number) => string;
    abbreviateNumber: (value: number) => string;
    formatLarge: (value: number, decimals?: number) => string;
    formatPnl: (pnl: number) => string;
    formatSide: (side: string) => string;
    calculatePnlPercent: (entry: number, current: number, side: string) => number;
    getLeverageColor: (leverage: number, theme: any) => string;
    convertToLocalRoundedStr: (value: number, decimals?: number) => string;
    getMarginCurrency: (market?: Market, fallback?: string) => string;
    formatUsdValueIntl: (value: number) => string;
    formatUsdPriceIntl: (price: number) => string;
    formatCurrencyValueIntl: (value: number, currency: string) => string;
    calculateReturns: (
      position: Pick<Position, 'contracts' | 'leverage' | 'unrealizedPnl' | 'entryPrice'>,
      overrideUPNL?: number,
    ) => { roe: number; roi: number };
    getSigDigitsFromPrecision: (precision: number) => number;
    accountIsActive: (accountName: string) => boolean;
    getExchangeNameFromAccountName: (accountName: string) => ExchangeName | undefined;
    /** @deprecated desiredQuote is ignored — conversion is now deterministic per exchange */
    convertSymbol: (
      fromSymbol: string,
      fromExchangeName: ExchangeName,
      toExchangeName?: ExchangeName,
      desiredQuote?: string,
    ) => string;
    setActiveAccount: (account: string) => void;
    setActiveSymbol: (symbol: string, account?: string) => void;
    getActiveSymbol: () => string;
    getTrackedPrice: (
      trackEnabled: boolean,
      side: OrderSide,
      trackDistance: number,
      accountName: string,
      symbol: string,
      fallbackPrice: number,
    ) => number;
    getBBOMid: (ticker: Ticker) => number;
    getNearTouchPrice: (
      orderSide: OrderSide,
      ticker?: Ticker | null,
      market?: Market | null,
      exchangeName?: ExchangeName | null,
    ) => number | undefined;
    getFarTouchPrice: (
      orderSide: OrderSide,
      ticker?: Ticker | null,
      market?: Market | null,
      exchangeName?: ExchangeName | null,
    ) => number | undefined;
    getTotalBalanceFromBalance: (balance: Balance) => number;
    getTotalMarginFromBalance: (balance: Balance) => number;
    getAvailableMarginFromBalance: (balance: Balance) => number;

    // Sizing conversion utilities
    convertNotionalToNative: (notionalSize: number, symbol: string, accountName: string, price?: number) => number;
    convertBaseToNative: (baseSize: number, symbol: string, accountName: string, price?: number) => number;
    convertNativeToNotional: (nativeSize: number, symbol: string, accountName: string, price?: number) => number;
    convertNativeToBase: (nativeSize: number, symbol: string, accountName: string, price?: number) => number;
    getOrderForm: (symbol: string, accountName: string) => any;
    getOpenOrderWithInProgressByAccount: (accountName: string) => Order[];
    getBaseCoinFromSymbol: (symbol: string, exchangeName: ExchangeName) => string;
    findBtcSymbolForExchange: (exchange: Exchange, fallbackAnySymbol?: boolean) => string | undefined;
    toCanonicalSymbol: (symbol: string) => string;
    getSymbolLogo: (symbol: string, exchange: ExchangeName) => string;

    // Position and order calculations
    calculateFuturePositionSizeAtPrice: (
      market: Market,
      currentPosition: Position | undefined,
      currentPrice: number,
      targetPrice: number,
      pnl: number,
    ) => number;
    calculateImr: (exchange: Exchange, market: Market, size: number, price: number) => number;
    getCurrentPositionSizeAndLeverage: (positions: Position[], symbol: string) => { size: number; leverage: number };
    validateOrderSize: (market: Market, orderSize: number, price?: number) => { valid: boolean; error?: string };
    getAvailableMaxOrderSize: (options: {
      availableMargin: number;
      leverage: number;
      price: number;
      market?: Market;
      bufferMult?: number;
      oppositePositionSize?: number;
      btcPrice?: number;
    }) => number;
    isFullStop: (order: Order) => boolean;

    // Balance utilities
    getBalanceSlice: (accountName: string) => Balance;

    // Exchange utilities
    /** @deprecated Use account-scoped helpers such as getMarket, getTicker, getStore, or getBalanceSlice. */
    getPublicExchangeByName: (name: ExchangeName) => Exchange | null;
    /** @deprecated Use account-scoped helpers such as getMarket, getTicker, getStore, or getBalanceSlice. */
    getExchangeByName: (name: ExchangeName) => Exchange | null;

    // Price utilities
    getReferencePriceForTriggerType: (triggerType: string, ticker: Ticker) => number;

    // Color utilities
    generateOpaqueColor: (color: string, opacity: number) => string;
    getColorIsLight: (color: string) => boolean;
    getContrastColor: (color: string) => string;
    safeTradingViewColor: (color: string) => string;
    getTheme: () => ModuleTheme;
    getCandleEndTime: (timeframe: Timeframe | SecondsTimeframe, timeInSeconds: number) => number;
    getCandleStartTime: (timeframe: Timeframe | SecondsTimeframe, timeInSeconds: number) => number;
    getNumCandlesInRange: (timeframe: Timeframe, from: number, to: number) => number;
    getTicker: (symbol: string, accountName: string) => Ticker | null;
    getMarket: (symbol: string, accountName: string) => Market | null;
    getTickerPredictedBestAsk: (ticker: Ticker) => number;
    getTickerPredictedBestBid: (ticker: Ticker) => number;
    normalizeEpochToSeconds: (epoch: number) => number;
    omitUndefined: (obj: any) => any;
    sleep: (ms: number) => Promise<void>;
    uuid: () => string;

    // Risk calculation utilities
    risk: {
      formatPnl: (pnl: number, precision?: number, prefix?: string) => string;
      filterAndSortOrdersInProfitDirection: (
        orders: Order[],
        entryPrice: number,
        positionSide: PositionSide,
      ) => Order[];
      filterAndSortOrdersInLossDirection: (orders: Order[], entryPrice: number, positionSide: PositionSide) => Order[];
      calculateOrdersRisk: (
        markets: Market[],
        tickers: Ticker[],
        positions: Position[],
        orders: Order[],
      ) => { [orderId: string]: any };
      calculateRiskAtPrice: (
        price: number,
        symbol: string,
        ordersRisk: { [orderId: string]: any },
        positions: Position[],
        orders: Order[],
      ) => {
        positionSize: number;
        positionSide: PositionSide;
        unrealizedPnl: number;
        realizedPnl: number;
      } | null;
    };

    math: {
      roundToNearestMultiple: (value: number, multiple: number) => number;
      roundToNearestMultipleUp: (value: number, multiple: number) => number;
      roundToNearestMultipleDown: (value: number, multiple: number) => number;
      adjust: (value: number, precision: number) => number;
      getSigDigitsFromPrecision: (precision: number) => number;
      clamp: (value: number, min: number, max: number) => number;
      percentChange: (from: number, to: number) => number;
      valueChangePercent: (percent: number, value: number) => number;
    };
    privacy: (value: string, suffix?: string) => string;
  };

  components: {
    /**
     * Displays a number with color based on its value (green for positive, red for negative)
     *
     * Props:
     * - value: number - The numeric value to determine color
     * - children: React.ReactNode - The content to display
     */
    ColoredNumber: React.FC<ColoredNumberProps>;
    /**
     * Button with built-in confirmation dialog
     *
     * Props:
     * - popConfirmProps?: any - Ant Design PopConfirm props for confirmation
     * - Plus all standard Ant Design Button props
     */
    ButtonWithConfirm: React.FC<ButtonWithConfirmProps>;
    /**
     * Displays account information
     *
     * Props:
     * - name: string - The account name to display
     */
    Account: React.FC<AccountProps>;
    /**
     * Displays symbol with formatting and optional side indicator
     *
     * Props:
     * - accountName: string - The account name
     * - symbol: string - The trading symbol
     * - children: React.ReactNode - Content to display
     * - side?: OrderSide | PositionSide - Optional side for coloring
     * - style?: React.CSSProperties - Optional CSS styles
     * - readOnly?: boolean - Whether the display is read-only
     */
    SymbolDisplay: React.FC<SymbolDisplayProps>;
    /**
     * Displays exchange icon/logo
     *
     * Props:
     * - exchange: ExchangeName - The exchange name
     * - accountName?: string - Optional account name
     * - style?: React.CSSProperties - Optional CSS styles
     * - width?: number - Icon width
     * - height?: number - Icon height
     * - className?: string - Optional CSS class name
     * - inlineSpan?: boolean - Whether to render as inline span
     * - color?: boolean - Whether to show colored version
     */
    ExchangeIcon: React.FC<ExchangeIconProps>;
    /**
     * High-performance table component
     *
     * Props:
     * - dataSource: T[] - Array of data to display
     * - columns: any[] - Column definitions
     * - rowKey?: string | function - Unique key for each row
     * - loading?: boolean - Whether to show loading state
     * - size?: 'small' | 'middle' | 'large' - Table size variant
     * - Plus all Ant Design Table props
     */
    FastTable: React.FC<FastOrSimpleTableProps>;
    /**
     * Custom blue-themed tabs component
     *
     * Props:
     * - activeKey: string - Currently active tab key
     * - setActiveKey: (key: string) => void - Callback to change active tab
     * - items: Array - Tab items with key, label, and children
     * - height?: number - Optional fixed height
     * - width?: number - Optional fixed width
     * - extraHeight?: number - Additional height to add
     */
    BlueTabs: React.FC<BlueTabsProps>;
    /**
     * Input for order size with unit conversion
     *
     * Props:
     * - size: number - Current size value
     * - setSize: (size: number) => void - Callback to update size
     * - price?: number - Optional price for notional calculation
     * - activeSymbol: string - Current trading symbol
     * - activeAccount: string - Current account
     * - disabled?: boolean - Whether input is disabled
     */
    SizeInput: React.FC<SizeInputProps>;
    /**
     * Input for order price with tracking options
     *
     * Props:
     * - price: number - Current price value
     * - setPriceCallback: (price: number | null) => void - Update callback
     * - onFocus?: (e: FocusEvent) => void - Focus event handler
     * - title?: string - Input title/label
     * - disabled?: boolean - Whether input is disabled
     * - trackEnabled?: boolean - Whether price tracking is enabled
     * - activeSymbol: string - Current trading symbol
     * - activeAccount: string - Current account
     * - suffix?: React.ReactNode - Content to show after input
     * - style?: React.CSSProperties - Optional CSS styles
     */
    PriceInput: React.FC<PriceInputProps>;
    /**
     * Quick size preset buttons for orders
     *
     * Props:
     * - prevSize: number - Previous size value
     * - setSize: (size: number) => void - Callback to update size
     * - activeAccount: string - Current account
     * - activeSymbol: string - Current trading symbol
     * - disabled?: boolean - Whether buttons are disabled
     * - price?: number - Optional price for calculations
     */
    OrderSizeButtons: React.FC<OrderSizeButtonsProps>;
    /**
     * Quick order placement button
     *
     * Props:
     * - offset: number - Price offset from current market
     * - side: OrderSide - Order side
     * - type: 'offer' | 'take' - Order type
     * - size: number - Order size
     * - postOnly?: boolean - Whether to place as post-only
     * - reduceOnly: boolean - Whether to place as reduce-only
     * - activeSymbol: string - Current trading symbol
     * - activeAccount: string - Current account
     * - disabled?: boolean - Whether button is disabled
     */
    QuickOrderButton: React.FC<QuickOrderButtonProps>;
    /**
     * Options for post-only and reduce-only order settings
     *
     * Props:
     * - hidePost?: boolean - Whether to hide post-only option
     * - hideReduce?: boolean - Whether to hide reduce-only option
     * - post?: boolean - Current post-only state
     * - reduce: boolean - Current reduce-only state
     * - setPostCallback?: (e: boolean) => void - Update post-only
     * - setReduceCallback?: (e: boolean) => void - Update reduce-only
     * - disablePost?: boolean - Whether post-only is disabled
     * - disabledReduce?: boolean - Whether reduce-only is disabled
     * - showClose?: boolean - Whether to show close option
     * - close?: boolean - Current close state
     * - setCloseCallback?: (e: boolean) => void - Update close
     */
    PostReduceOptions: React.FC<PostReduceOptionsProps>;

    /**
     * Column component for displaying realized PnL in position tables
     *
     * Props:
     * - position: Position data including account, symbol, side, and realizedPnl
     */
    RealizedPnlColumn: React.FC<{ position: any }>;

    /**
     * Column component for displaying position size in position tables
     *
     * Props:
     * - position: Position data including size, notional, and display options
     */
    SizeColumn: React.FC<{ position: any }>;

    /**
     * Column component for displaying unrealized PnL in position tables
     *
     * Props:
     * - position: Position data including unrealizedPnl and related metrics
     */
    UnrealizedPnlColumn: React.FC<{ position: any }>;

    /**
     * Popover side panel for open positions settings
     *
     * Provides toggles for:
     * - Show liquidation percentage
     * - Show mark price distance
     * - Hide spot dust positions
     *
     * @example
     * \`\`\`tsx
     * <Popover content={<OpenPositionsPopoverSide />}>
     *   <Button>Settings</Button>
     * </Popover>
     * \`\`\`
     */
    OpenPositionsPopoverSide: React.FC;

    /**
     * Quick actions popover for position management
     *
     * Props:
     * - position?: Position to act on (optional)
     * - positionSide?: 'long' | 'short' - Side filter for positions
     *
     * Provides quick actions like:
     * - Market buy/sell orders at various percentages
     * - Limit orders
     * - TWAP orders
     * - Position closing
     */
    PositionsQuickActionsPopover: React.FC<{
      position?: any;
      positionSide?: 'long' | 'short';
    }>;
  };

  constants: {
    OrderSide: {
      Buy: 'buy';
      Sell: 'sell';
    };
    OrderType: {
      Market: 'market';
      Limit: 'limit';
      StopLoss: 'stop_market';
      TakeProfit: 'take_profit_market';
      TrailingStopLoss: 'trailing_stop_market';
    };
    OrderStatus: {
      Open: 'open';
      Closed: 'closed';
      Canceled: 'canceled';
      Creating: 'creating';
      Updating: 'updating';
      Canceling: 'canceling';
    };
    PositionSide: {
      Long: 'long';
      Short: 'short';
    };
    MarginType: {
      Isolated: 'isolated';
      Cross: 'cross';
    };
    PositionMode: {
      Hedged: 'hedged';
      OneWay: 'oneway';
    };
    OrderTimeInForce: {
      GoodTillCancel: 'GoodTillCancel';
      ImmediateOrCancel: 'ImmediateOrCancel';
      FillOrKill: 'FillOrKill';
      PostOnly: 'PostOnly';
    };
    OrderStopTriggerType: {
      MarkPrice: 'mark_price';
      LastPrice: 'last_price';
      IndexPrice: 'index_price';
    };
    OrderRejectReason: {
      PostOnly: 'PostOnly';
      InsufficientBalance: 'InsufficientBalance';
      ReduceOnly: 'ReduceOnly';
    };
  };

  orders: {
    // These match the actual function signatures but return wrapped results
    placeMarketOrder: (
      symbol: string,
      account: string,
      side: OrderSide,
      options?: Partial<PlaceOrderOptions>,
    ) => Promise<string[] | undefined>;

    placeLimitOrder: (
      symbol: string,
      account: string,
      side: OrderSide,
      options?: Partial<PlaceOrderOptions>,
    ) => Promise<string[] | undefined>;

    placeStopLossOrder: (
      symbol: string,
      account: string,
      side: OrderSide,
      options?: Partial<StopOrderOptions>,
    ) => Promise<string[] | undefined>;

    placeScaledOrder: (
      symbol: string,
      account: string,
      side: OrderSide,
      options?: Partial<PlaceOrderOptions>,
    ) => Promise<string[] | undefined>;

    placeTWAPOrder: (symbol: string, account: string, side: OrderSide, options?: Partial<TwapOptions>) => Promise<void>;

    cancelOrder: (account: string, order: Order) => Promise<void>;

    cancelOrders: (account: string, orders: Order[]) => Promise<void>;

    updateOrder: (
      accountName: string,
      order: Order,
      updates: UpdateOrderOpts['update'],
    ) => Promise<string[] | undefined>;

    chaseOrder: (
      accountName: string,
      order: { symbol: string; side: OrderSide; size?: number },
      options: { size?: number; reduce?: boolean; delay?: number },
    ) => Promise<void>;

    closePosition: (position: Position & { account: string }) => Promise<string[] | undefined>;

    setBreakeven: (position: Position & { account: string; avgEntryPrice: number }) => Promise<string[] | undefined>;

    setLeverage: (accountName: string, symbol: string, leverage: number, side: 'long' | 'short') => Promise<void>;
  };

  toast: {
    success: (message: string, options?: ToastOptions) => void;
    error: (message: string, options?: ToastOptions) => void;
    warning: (message: string, options?: ToastOptions) => void;
    info: (message: string, options?: ToastOptions) => void;
  };

  exchange: {
    /**
     * @deprecated Returns the LIVE store, a host object that cannot cross the
     * module sandbox boundary. Use \`getStoreSnapshot\` for a one-off read, or
     * \`api.hooks.*\` for live values that re-render.
     */
    getStore: () => DefaultStore | null;

    /**
     * A plain, serializable copy of an account's store.
     *
     * Use this for a one-off read — dumping state, exporting, inspecting. For
     * values that should update the UI, use the hooks (\`usePositions\`,
     * \`useOrders\`, \`useTickers\`, \`useMarkets\`, \`useBalance\`); a snapshot does
     * not re-render when the underlying data changes.
     */
    getStoreSnapshot: (accountName?: string) => {
      positions: Position[];
      orders: Order[];
      tickers: Ticker[];
      markets: Market[];
      balance: Balance | null;
      loaded: Record<string, boolean> | null;
    } | null;
    getMarkets: (accountName?: string) => Market[];
    getTickers: (accountName?: string) => Ticker[];
    getBalance: (accountName: string) => {
      /** Total balance (free + used) */
      total: number;
      /** Available balance for trading */
      free: number;
      /** Balance currently in use (in orders/positions) */
      used: number;
      /** Unrealized P&L */
      upnl: number;
    };
    getCombinedBalance: () => {
      total: number;
      free: number;
      used: number;
      upnl: number;
      longExposure: number;
      shortExposure: number;
      totalNotional: number;
      currencies: Record<string, { free: number; total: number; upnl: number; used: number }>;
    };
    getPositions: (options?: { symbol?: string; account?: string }) => DisplayedPosition[];
    getOrders: (options?: {
      symbol?: string;
      account?: string;
      type?: OrderType | OrderType[];
      status?: OrderStatus;
    }) => Order[];
    getTicker: (symbol?: string, accountName?: string) => Ticker | null;
    getMarket: (symbol?: string, accountName?: string) => Market | null;
    /**
     * Get basic account information for UI/editor usage.
     * If accountName is omitted, uses the active account.
     * Note: accountName is the SchizoTerminal account name you see in the account selector (usually derived from the API key you linked, e.g. "Binance-1").
     */
    getAccountInfo: (accountName?: string) => {
      name: string;
      exchange: ExchangeName;
      testnet: boolean;
      active: boolean;
      proxyRegion?: string;
      lastSymbol?: string;
      connected: boolean;
      loaded?: {
        balance?: boolean;
        positions?: boolean;
        orders?: boolean;
        markets?: boolean;
        tickers?: boolean;
      };
    } | null;
    /** Get all configured accounts (names match the account selector). */
    getAllAccounts: () => Array<{
      name: string;
      exchange: ExchangeName;
      testnet: boolean;
      active: boolean;
      proxyRegion?: string;
    }>;
  };

  log: {
    info: (message: string, ...args: any[]) => void;
    warn: (message: string, ...args: any[]) => void;
    error: (message: string, ...args: any[]) => void;
    debug: (message: string, ...args: any[]) => void;
  };

  // Lodash utilities (commonly used functions)
  lodash: {
    cloneDeep: <T>(value: T) => T;
    groupBy: <T>(collection: T[], iteratee: (value: T) => any) => Record<string, T[]>;
    orderBy: <T>(collection: T[], iteratees: any[], orders: any[]) => T[];
    debounce: <T extends (...args: any[]) => any>(func: T, wait?: number) => T;
    throttle: <T extends (...args: any[]) => any>(func: T, wait?: number) => T;
    merge: <T>(object: T, ...sources: any[]) => T;
    pick: <T>(object: T, paths: string[]) => Partial<T>;
    omit: <T>(object: T, paths: string[]) => Partial<T>;
  };
  _: {
    cloneDeep: <T>(value: T) => T;
    groupBy: <T>(collection: T[], iteratee: (value: T) => any) => Record<string, T[]>;
    orderBy: <T>(collection: T[], iteratees: any[], orders: any[]) => T[];
    debounce: <T extends (...args: any[]) => any>(func: T, wait?: number) => T;
    throttle: <T extends (...args: any[]) => any>(func: T, wait?: number) => T;
    merge: <T>(object: T, ...sources: any[]) => T;
    pick: <T>(object: T, paths: string[]) => Partial<T>;
    omit: <T>(object: T, paths: string[]) => Partial<T>;
  }; // Alias for lodash functions

  /**
   * Ant Design Icons
   *
   * All icons are React components that accept the following props:
   * - style?: React.CSSProperties - CSS styles
   * - className?: string - CSS class name
   * - onClick?: (e) => void - Click handler
   * - spin?: boolean - Rotate icon with animation
   * - rotate?: number - Rotate degrees (not animated)
   * - twoToneColor?: string | [string, string] - Two-tone icon primary color
   */
  icons: {
    // Directional Icons
    StepBackwardOutlined: any;
    StepForwardOutlined: any;
    FastBackwardOutlined: any;
    FastForwardOutlined: any;
    ShrinkOutlined: any;
    ArrowsAltOutlined: any;
    DownOutlined: any;
    UpOutlined: any;
    LeftOutlined: any;
    RightOutlined: any;
    CaretUpOutlined: any;
    CaretDownOutlined: any;
    CaretLeftOutlined: any;
    CaretRightOutlined: any;
    UpCircleOutlined: any;
    DownCircleOutlined: any;
    LeftCircleOutlined: any;
    RightCircleOutlined: any;
    DoubleRightOutlined: any;
    DoubleLeftOutlined: any;
    VerticalLeftOutlined: any;
    VerticalRightOutlined: any;
    VerticalAlignTopOutlined: any;
    VerticalAlignMiddleOutlined: any;
    VerticalAlignBottomOutlined: any;
    ForwardOutlined: any;
    BackwardOutlined: any;
    RollbackOutlined: any;
    EnterOutlined: any;
    RetweetOutlined: any;
    SwapOutlined: any;
    SwapLeftOutlined: any;
    SwapRightOutlined: any;
    ArrowUpOutlined: any;
    ArrowDownOutlined: any;
    ArrowLeftOutlined: any;
    ArrowRightOutlined: any;
    PlayCircleOutlined: any;
    UpSquareOutlined: any;
    DownSquareOutlined: any;
    LeftSquareOutlined: any;
    RightSquareOutlined: any;
    LoginOutlined: any;
    LogoutOutlined: any;
    MenuFoldOutlined: any;
    MenuUnfoldOutlined: any;
    BorderBottomOutlined: any;
    BorderHorizontalOutlined: any;
    BorderInnerOutlined: any;
    BorderOuterOutlined: any;
    BorderLeftOutlined: any;
    BorderRightOutlined: any;
    BorderTopOutlined: any;
    BorderVerticleOutlined: any;
    PicCenterOutlined: any;
    PicLeftOutlined: any;
    PicRightOutlined: any;
    RadiusBottomleftOutlined: any;
    RadiusBottomrightOutlined: any;
    RadiusUpleftOutlined: any;
    RadiusUprightOutlined: any;
    FullscreenOutlined: any;
    FullscreenExitOutlined: any;

    // Suggested Icons
    QuestionOutlined: any;
    QuestionCircleOutlined: any;
    PlusOutlined: any;
    PlusCircleOutlined: any;
    PauseOutlined: any;
    PauseCircleOutlined: any;
    MinusOutlined: any;
    MinusCircleOutlined: any;
    PlusSquareOutlined: any;
    MinusSquareOutlined: any;
    InfoOutlined: any;
    InfoCircleOutlined: any;
    ExclamationOutlined: any;
    ExclamationCircleOutlined: any;
    CloseOutlined: any;
    CloseCircleOutlined: any;
    CloseSquareOutlined: any;
    CheckOutlined: any;
    CheckCircleOutlined: any;
    CheckSquareOutlined: any;
    ClockCircleOutlined: any;
    WarningOutlined: any;
    IssuesCloseOutlined: any;
    StopOutlined: any;

    // Editor Icons
    EditOutlined: any;
    FormOutlined: any;
    CopyOutlined: any;
    ScissorOutlined: any;
    DeleteOutlined: any;
    SnippetsOutlined: any;
    DiffOutlined: any;
    HighlightOutlined: any;
    AlignCenterOutlined: any;
    AlignLeftOutlined: any;
    AlignRightOutlined: any;
    BgColorsOutlined: any;
    BoldOutlined: any;
    ItalicOutlined: any;
    UnderlineOutlined: any;
    StrikethroughOutlined: any;
    RedoOutlined: any;
    UndoOutlined: any;
    ZoomInOutlined: any;
    ZoomOutOutlined: any;
    FontColorsOutlined: any;
    FontSizeOutlined: any;
    LineHeightOutlined: any;
    DashOutlined: any;
    SmallDashOutlined: any;
    SortAscendingOutlined: any;
    SortDescendingOutlined: any;
    DragOutlined: any;
    OrderedListOutlined: any;
    UnorderedListOutlined: any;
    RadiusSettingOutlined: any;
    ColumnWidthOutlined: any;
    ColumnHeightOutlined: any;

    // Data Icons
    AreaChartOutlined: any;
    PieChartOutlined: any;
    BarChartOutlined: any;
    DotChartOutlined: any;
    LineChartOutlined: any;
    RadarChartOutlined: any;
    HeatMapOutlined: any;
    FallOutlined: any;
    RiseOutlined: any;
    StockOutlined: any;
    BoxPlotOutlined: any;
    FundOutlined: any;
    SlidersOutlined: any;

    // Brand and Logos
    AndroidOutlined: any;
    AppleOutlined: any;
    WindowsOutlined: any;
    IeOutlined: any;
    ChromeOutlined: any;
    GithubOutlined: any;
    AliwangwangOutlined: any;
    DingdingOutlined: any;
    WeiboSquareOutlined: any;
    WeiboCircleOutlined: any;
    TaobaoCircleOutlined: any;
    Html5Outlined: any;
    WeiboOutlined: any;
    TwitterOutlined: any;
    WechatOutlined: any;
    YoutubeOutlined: any;
    AlipayCircleOutlined: any;
    TaobaoOutlined: any;
    SkypeOutlined: any;
    QqOutlined: any;
    MediumWorkmarkOutlined: any;
    GitlabOutlined: any;
    MediumOutlined: any;
    LinkedinOutlined: any;
    GooglePlusOutlined: any;
    DropboxOutlined: any;
    FacebookOutlined: any;
    CodepenOutlined: any;
    CodeSandboxOutlined: any;
    AmazonOutlined: any;
    GoogleOutlined: any;
    CodepenCircleOutlined: any;
    AlipayOutlined: any;
    AntDesignOutlined: any;
    AntCloudOutlined: any;
    AliyunOutlined: any;
    ZhihuOutlined: any;
    SlackOutlined: any;
    SlackSquareOutlined: any;
    BehanceOutlined: any;
    BehanceSquareOutlined: any;
    DribbbleOutlined: any;
    DribbbleSquareOutlined: any;
    InstagramOutlined: any;
    YuqueOutlined: any;
    AlibabaOutlined: any;
    YahooOutlined: any;
    RedditOutlined: any;
    SketchOutlined: any;
    AccountBookOutlined: any;
    AimOutlined: any;
    AlertOutlined: any;
    ApartmentOutlined: any;

    // Application Icons
    ApiOutlined: any;
    AppstoreAddOutlined: any;
    AppstoreOutlined: any;
    AudioOutlined: any;
    AudioMutedOutlined: any;
    AuditOutlined: any;
    BankOutlined: any;
    BarcodeOutlined: any;
    BarsOutlined: any;
    BellOutlined: any;
    BlockOutlined: any;
    BookOutlined: any;
    BorderOutlined: any;
    BorderlessTableOutlined: any;
    BranchesOutlined: any;
    BugOutlined: any;
    BuildOutlined: any;
    BulbOutlined: any;
    CalculatorOutlined: any;
    CalendarOutlined: any;
    CameraOutlined: any;
    CarOutlined: any;
    CarryOutOutlined: any;
    CiCircleOutlined: any;
    CiOutlined: any;
    ClearOutlined: any;
    CloudDownloadOutlined: any;
    CloudOutlined: any;
    CloudServerOutlined: any;
    CloudSyncOutlined: any;
    CloudUploadOutlined: any;
    ClusterOutlined: any;
    CodeOutlined: any;
    CoffeeOutlined: any;
    CommentOutlined: any;
    CompassOutlined: any;
    CompressOutlined: any;
    ConsoleSqlOutlined: any;
    ContactsOutlined: any;
    ContainerOutlined: any;
    ControlOutlined: any;
    CopyrightOutlined: any;
    CreditCardOutlined: any;
    CrownOutlined: any;
    CustomerServiceOutlined: any;
    DashboardOutlined: any;
    DatabaseOutlined: any;
    DeleteColumnOutlined: any;
    DeleteRowOutlined: any;
    DeliveredProcedureOutlined: any;
    DeploymentUnitOutlined: any;
    DesktopOutlined: any;
    DisconnectOutlined: any;
    DislikeOutlined: any;
    DollarCircleOutlined: any;
    DollarOutlined: any;
    DownloadOutlined: any;
    EllipsisOutlined: any;
    EnvironmentOutlined: any;
    EuroCircleOutlined: any;
    EuroOutlined: any;
    ExceptionOutlined: any;
    ExpandAltOutlined: any;
    ExpandOutlined: any;
    ExperimentOutlined: any;
    ExportOutlined: any;
    EyeOutlined: any;
    EyeInvisibleOutlined: any;
    FieldBinaryOutlined: any;
    FieldNumberOutlined: any;
    FieldStringOutlined: any;
    FieldTimeOutlined: any;
    FileAddOutlined: any;
    FileDoneOutlined: any;
    FileExcelOutlined: any;
    FileExclamationOutlined: any;
    FileOutlined: any;
    FileGifOutlined: any;
    FileImageOutlined: any;
    FileJpgOutlined: any;
    FileMarkdownOutlined: any;
    FilePdfOutlined: any;
    FilePptOutlined: any;
    FileProtectOutlined: any;
    FileSearchOutlined: any;
    FileSyncOutlined: any;
    FileTextOutlined: any;
    FileUnknownOutlined: any;
    FileWordOutlined: any;
    FileZipOutlined: any;
    FilterOutlined: any;
    FireOutlined: any;
    FlagOutlined: any;
    FolderAddOutlined: any;
    FolderOutlined: any;
    FolderOpenOutlined: any;
    FolderViewOutlined: any;
    ForkOutlined: any;
    FormatPainterOutlined: any;
    FrownOutlined: any;
    FunctionOutlined: any;
    FundProjectionScreenOutlined: any;
    FundViewOutlined: any;
    FunnelPlotOutlined: any;
    GatewayOutlined: any;
    GifOutlined: any;
    GiftOutlined: any;
    GlobalOutlined: any;
    GoldOutlined: any;
    GroupOutlined: any;
    HddOutlined: any;
    HeartOutlined: any;
    HistoryOutlined: any;
    HolderOutlined: any;
    HomeOutlined: any;
    HourglassOutlined: any;
    IdcardOutlined: any;
    ImportOutlined: any;
    InboxOutlined: any;
    InsertRowAboveOutlined: any;
    InsertRowBelowOutlined: any;
    InsertRowLeftOutlined: any;
    InsertRowRightOutlined: any;
    InsuranceOutlined: any;
    InteractionOutlined: any;
    KeyOutlined: any;
    LaptopOutlined: any;
    LayoutOutlined: any;
    LikeOutlined: any;
    LineOutlined: any;
    LinkOutlined: any;
    Loading3QuartersOutlined: any;
    LoadingOutlined: any;
    LockOutlined: any;
    MacCommandOutlined: any;
    MailOutlined: any;
    ManOutlined: any;
    MedicineBoxOutlined: any;
    MehOutlined: any;
    MenuOutlined: any;
    MergeCellsOutlined: any;
    MessageOutlined: any;
    MobileOutlined: any;
    MoneyCollectOutlined: any;
    MonitorOutlined: any;
    MoreOutlined: any;
    NodeCollapseOutlined: any;
    NodeExpandOutlined: any;
    NodeIndexOutlined: any;
    NotificationOutlined: any;
    NumberOutlined: any;
    OneToOneOutlined: any;
    PaperClipOutlined: any;
    PartitionOutlined: any;
    PayCircleOutlined: any;
    PercentageOutlined: any;
    PhoneOutlined: any;
    PictureOutlined: any;
    PlaySquareOutlined: any;
    PoundCircleOutlined: any;
    PoundOutlined: any;
    PoweroffOutlined: any;
    PrinterOutlined: any;
    ProfileOutlined: any;
    ProjectOutlined: any;
    PropertySafetyOutlined: any;
    PullRequestOutlined: any;
    PushpinOutlined: any;
    QrcodeOutlined: any;
    ReadOutlined: any;
    ReconciliationOutlined: any;
    RedEnvelopeOutlined: any;
    ReloadOutlined: any;
    RestOutlined: any;
    RobotOutlined: any;
    RocketOutlined: any;
    RotateLeftOutlined: any;
    RotateRightOutlined: any;
    SafetyCertificateOutlined: any;
    SafetyOutlined: any;
    SaveOutlined: any;
    ScanOutlined: any;
    ScheduleOutlined: any;
    SearchOutlined: any;
    SecurityScanOutlined: any;
    SelectOutlined: any;
    SendOutlined: any;
    SettingOutlined: any;
    ShakeOutlined: any;
    ShareAltOutlined: any;
    ShopOutlined: any;
    ShoppingCartOutlined: any;
    ShoppingOutlined: any;
    SisternodeOutlined: any;
    SkinOutlined: any;
    SmileOutlined: any;
    SolutionOutlined: any;
    SoundOutlined: any;
    SplitCellsOutlined: any;
    StarOutlined: any;
    SubnodeOutlined: any;
    SwitcherOutlined: any;
    SyncOutlined: any;
    TableOutlined: any;
    TabletOutlined: any;
    TagOutlined: any;
    TagsOutlined: any;
    TeamOutlined: any;
    ThunderboltOutlined: any;
    ToTopOutlined: any;
    ToolOutlined: any;
    TrademarkCircleOutlined: any;
    TrademarkOutlined: any;
    TransactionOutlined: any;
    TranslationOutlined: any;
    TrophyOutlined: any;
    UngroupOutlined: any;
    UnlockOutlined: any;
    UploadOutlined: any;
    UsbOutlined: any;
    UserAddOutlined: any;
    UserDeleteOutlined: any;
    UserOutlined: any;
    UserSwitchOutlined: any;
    UsergroupAddOutlined: any;
    UsergroupDeleteOutlined: any;
    VerifiedOutlined: any;
    VideoCameraAddOutlined: any;
    VideoCameraOutlined: any;
    WalletOutlined: any;
    WhatsAppOutlined: any;
    WifiOutlined: any;
    WomanOutlined: any;

    // Filled Icons
    StepBackwardFilled: any;
    StepForwardFilled: any;
    FastBackwardFilled: any;
    FastForwardFilled: any;
    CaretUpFilled: any;
    CaretDownFilled: any;
    CaretLeftFilled: any;
    CaretRightFilled: any;
    UpCircleFilled: any;
    DownCircleFilled: any;
    LeftCircleFilled: any;
    RightCircleFilled: any;
    ForwardFilled: any;
    BackwardFilled: any;
    PlayCircleFilled: any;
    UpSquareFilled: any;
    DownSquareFilled: any;
    LeftSquareFilled: any;
    RightSquareFilled: any;
    QuestionCircleFilled: any;
    PlusCircleFilled: any;
    PauseCircleFilled: any;
    MinusCircleFilled: any;
    PlusSquareFilled: any;
    MinusSquareFilled: any;
    InfoCircleFilled: any;
    ExclamationCircleFilled: any;
    CloseCircleFilled: any;
    CloseSquareFilled: any;
    CheckCircleFilled: any;
    CheckSquareFilled: any;
    ClockCircleFilled: any;
    WarningFilled: any;
    StopFilled: any;
    EditFilled: any;
    CopyFilled: any;
    DeleteFilled: any;
    SnippetsFilled: any;
    DiffFilled: any;
    HighlightFilled: any;
    PieChartFilled: any;
    BoxPlotFilled: any;
    FundFilled: any;
    SlidersFilled: any;
    AndroidFilled: any;
    AppleFilled: any;
    WindowsFilled: any;
    ChromeFilled: any;
    GithubFilled: any;
    AliwangwangFilled: any;
    WeiboSquareFilled: any;
    WeiboCircleFilled: any;
    TaobaoCircleFilled: any;
    Html5Filled: any;
    WechatFilled: any;
    YoutubeFilled: any;
    AlipayCircleFilled: any;
    SkypeFilled: any;
    GitlabFilled: any;
    LinkedinFilled: any;
    FacebookFilled: any;
    CodeSandboxCircleFilled: any;
    CodepenCircleFilled: any;
    SlackSquareFilled: any;
    SlackCircleFilled: any;
    BehanceSquareFilled: any;
    BehanceCircleFilled: any;
    DribbbleSquareFilled: any;
    DribbbleCircleFilled: any;
    InstagramFilled: any;
    YuqueFilled: any;
    YahooFilled: any;
    AccountBookFilled: any;
    AlertFilled: any;
    AlipaySquareFilled: any;
    AmazonCircleFilled: any;
    AmazonSquareFilled: any;
    AppstoreFilled: any;
    AudioFilled: any;
    BankFilled: any;
    BellFilled: any;
    BookFilled: any;
    BugFilled: any;
    BuildFilled: any;
    BulbFilled: any;
    CalculatorFilled: any;
    CalendarFilled: any;
    CameraFilled: any;
    CarFilled: any;
    CarryOutFilled: any;
    CiCircleFilled: any;
    CloudFilled: any;
    CodeFilled: any;
    CompassFilled: any;
    ContactsFilled: any;
    ContainerFilled: any;
    ControlFilled: any;
    CreditCardFilled: any;
    CrownFilled: any;
    CustomerServiceFilled: any;
    DashboardFilled: any;
    DatabaseFilled: any;
    DislikeFilled: any;
    DollarCircleFilled: any;
    EnvironmentFilled: any;
    EuroCircleFilled: any;
    ExperimentFilled: any;
    EyeFilled: any;
    EyeInvisibleFilled: any;
    FileAddFilled: any;
    FileExcelFilled: any;
    FileExclamationFilled: any;
    FileFilled: any;
    FileImageFilled: any;
    FileMarkdownFilled: any;
    FilePdfFilled: any;
    FilePptFilled: any;
    FileTextFilled: any;
    FileUnknownFilled: any;
    FileWordFilled: any;
    FileZipFilled: any;
    FilterFilled: any;
    FireFilled: any;
    FlagFilled: any;
    FolderAddFilled: any;
    FolderFilled: any;
    FolderOpenFilled: any;
    FormatPainterFilled: any;
    FrownFilled: any;
    FunnelPlotFilled: any;
    GiftFilled: any;
    GoldFilled: any;
    GoldenFilled: any;
    GoogleCircleFilled: any;
    GooglePlusCircleFilled: any;
    GooglePlusSquareFilled: any;
    GoogleSquareFilled: any;
    HddFilled: any;
    HeartFilled: any;
    HomeFilled: any;
    HourglassFilled: any;
    IdcardFilled: any;
    IeCircleFilled: any;
    IeSquareFilled: any;
    InsuranceFilled: any;
    InteractionFilled: any;
    LayoutFilled: any;
    LikeFilled: any;
    LockFilled: any;
    MacCommandFilled: any;
    MailFilled: any;
    MedicineBoxFilled: any;
    MediumCircleFilled: any;
    MediumSquareFilled: any;
    MehFilled: any;
    MessageFilled: any;
    MobileFilled: any;
    MoneyCollectFilled: any;
    NotificationFilled: any;
    PayCircleFilled: any;
    PhoneFilled: any;
    PictureFilled: any;
    PlaySquareFilled: any;
    PoundCircleFilled: any;
    PrinterFilled: any;
    ProfileFilled: any;
    ProjectFilled: any;
    PropertySafetyFilled: any;
    PushpinFilled: any;
    QqCircleFilled: any;
    QqSquareFilled: any;
    ReadFilled: any;
    ReconciliationFilled: any;
    RedEnvelopeFilled: any;
    RedditCircleFilled: any;
    RedditSquareFilled: any;
    RestFilled: any;
    RobotFilled: any;
    RocketFilled: any;
    SafetyCertificateFilled: any;
    SafetyFilled: any;
    SaveFilled: any;
    ScheduleFilled: any;
    SecurityScanFilled: any;
    SettingFilled: any;
    ShopFilled: any;
    ShoppingFilled: any;
    SignalFilled: any;
    SketchCircleFilled: any;
    SketchSquareFilled: any;
    SkinFilled: any;
    SmileFilled: any;
    SoundFilled: any;
    StarFilled: any;
    SwitcherFilled: any;
    TabletFilled: any;
    TagFilled: any;
    TagsFilled: any;
    TaobaoSquareFilled: any;
    ThunderboltFilled: any;
    ToolFilled: any;
    TrademarkCircleFilled: any;
    TrophyFilled: any;
    TwitterCircleFilled: any;
    TwitterSquareFilled: any;
    UnlockFilled: any;
    UsbFilled: any;
    VideoCameraFilled: any;
    WalletFilled: any;
    ZhihuCircleFilled: any;
    ZhihuSquareFilled: any;

    // Two Tone Icons
    AccountBookTwoTone: any;
    AlertTwoTone: any;
    ApiTwoTone: any;
    AppstoreTwoTone: any;
    AudioTwoTone: any;
    BankTwoTone: any;
    BellTwoTone: any;
    BookTwoTone: any;
    BoxPlotTwoTone: any;
    BugTwoTone: any;
    BuildTwoTone: any;
    BulbTwoTone: any;
    CalculatorTwoTone: any;
    CalendarTwoTone: any;
    CameraTwoTone: any;
    CarTwoTone: any;
    CarryOutTwoTone: any;
    CheckCircleTwoTone: any;
    CheckSquareTwoTone: any;
    CiCircleTwoTone: any;
    CiTwoTone: any;
    ClockCircleTwoTone: any;
    CloseCircleTwoTone: any;
    CloseSquareTwoTone: any;
    CloudTwoTone: any;
    CodeTwoTone: any;
    CompassTwoTone: any;
    ContactsTwoTone: any;
    ContainerTwoTone: any;
    ControlTwoTone: any;
    CopyTwoTone: any;
    CopyrightTwoTone: any;
    CreditCardTwoTone: any;
    CrownTwoTone: any;
    CustomerServiceTwoTone: any;
    DashboardTwoTone: any;
    DatabaseTwoTone: any;
    DeleteTwoTone: any;
    DiffTwoTone: any;
    DislikeTwoTone: any;
    DollarCircleTwoTone: any;
    DollarTwoTone: any;
    DownCircleTwoTone: any;
    DownSquareTwoTone: any;
    EditTwoTone: any;
    EnvironmentTwoTone: any;
    EuroCircleTwoTone: any;
    EuroTwoTone: any;
    ExclamationCircleTwoTone: any;
    ExperimentTwoTone: any;
    EyeTwoTone: any;
    EyeInvisibleTwoTone: any;
    FileAddTwoTone: any;
    FileExcelTwoTone: any;
    FileExclamationTwoTone: any;
    FileTwoTone: any;
    FileImageTwoTone: any;
    FileMarkdownTwoTone: any;
    FilePdfTwoTone: any;
    FilePptTwoTone: any;
    FileTextTwoTone: any;
    FileUnknownTwoTone: any;
    FileWordTwoTone: any;
    FileZipTwoTone: any;
    FilterTwoTone: any;
    FireTwoTone: any;
    FlagTwoTone: any;
    FolderAddTwoTone: any;
    FolderTwoTone: any;
    FolderOpenTwoTone: any;
    FrownTwoTone: any;
    FundTwoTone: any;
    FunnelPlotTwoTone: any;
    GiftTwoTone: any;
    GoldTwoTone: any;
    HddTwoTone: any;
    HeartTwoTone: any;
    HighlightTwoTone: any;
    HomeTwoTone: any;
    HourglassTwoTone: any;
    Html5TwoTone: any;
    IdcardTwoTone: any;
    InfoCircleTwoTone: any;
    InsuranceTwoTone: any;
    InteractionTwoTone: any;
    LayoutTwoTone: any;
    LeftCircleTwoTone: any;
    LeftSquareTwoTone: any;
    LikeTwoTone: any;
    LockTwoTone: any;
    MailTwoTone: any;
    MedicineBoxTwoTone: any;
    MehTwoTone: any;
    MessageTwoTone: any;
    MinusCircleTwoTone: any;
    MinusSquareTwoTone: any;
    MobileTwoTone: any;
    MoneyCollectTwoTone: any;
    NotificationTwoTone: any;
    PauseCircleTwoTone: any;
    PayCircleTwoTone: any;
    PhoneTwoTone: any;
    PictureTwoTone: any;
    PieChartTwoTone: any;
    PlayCircleTwoTone: any;
    PlaySquareTwoTone: any;
    PlusCircleTwoTone: any;
    PlusSquareTwoTone: any;
    PoundCircleTwoTone: any;
    PrinterTwoTone: any;
    ProfileTwoTone: any;
    ProjectTwoTone: any;
    PropertySafetyTwoTone: any;
    PushpinTwoTone: any;
    QuestionCircleTwoTone: any;
    ReconciliationTwoTone: any;
    RedEnvelopeTwoTone: any;
    RestTwoTone: any;
    RightCircleTwoTone: any;
    RightSquareTwoTone: any;
    RocketTwoTone: any;
    SafetyCertificateTwoTone: any;
    SaveTwoTone: any;
    ScheduleTwoTone: any;
    SecurityScanTwoTone: any;
    SettingTwoTone: any;
    ShopTwoTone: any;
    ShoppingTwoTone: any;
    SkinTwoTone: any;
    SlidersTwoTone: any;
    SmileTwoTone: any;
    SnippetsTwoTone: any;
    SoundTwoTone: any;
    StarTwoTone: any;
    StopTwoTone: any;
    SwitcherTwoTone: any;
    TabletTwoTone: any;
    TagTwoTone: any;
    TagsTwoTone: any;
    ThunderboltTwoTone: any;
    ToolTwoTone: any;
    TrademarkCircleTwoTone: any;
    TrophyTwoTone: any;
    UnlockTwoTone: any;
    UpCircleTwoTone: any;
    UpSquareTwoTone: any;
    UsbTwoTone: any;
    VideoCameraTwoTone: any;
    WalletTwoTone: any;
    WarningTwoTone: any;
  };

  /**
   * Font Awesome icon support
   *
   * @example
   * \`\`\`tsx
   * const { fontAwesome } = api;
   * const { Icon, icons } = fontAwesome;
   *
   * // Using predefined icons
   * <Icon icon={icons.chevronDown} />
   *
   * // Using from icon libraries
   * <Icon icon={fontAwesome.solid.faUser} />
   * <Icon icon={fontAwesome.regular.faHeart} />
   * <Icon icon={fontAwesome.brands.faGithub} />
   * \`\`\`
   */
  fontAwesome: {
    /**
     * Font Awesome Icon component
     *
     * Common props:
     * - icon: IconDefinition - The icon to display
     * - size?: SizeProp - Icon size ('2xs' | 'xs' | 'sm' | 'lg' | 'xl' | '2xl' | '1x' | '2x' | '3x' | '4x' | '5x' | '6x' | '7x' | '8x' | '9x' | '10x')
     * - color?: string - Icon color
     * - spin?: boolean - Spin animation
     * - pulse?: boolean - Pulse animation
     * - rotation?: 90 | 180 | 270 - Rotation angle
     * - flip?: 'horizontal' | 'vertical' | 'both' - Flip direction
     * - className?: string - Additional CSS classes
     */
    Icon: React.ComponentType<{
      icon: any;
      size?:
        | '2xs'
        | 'xs'
        | 'sm'
        | 'lg'
        | 'xl'
        | '2xl'
        | '1x'
        | '2x'
        | '3x'
        | '4x'
        | '5x'
        | '6x'
        | '7x'
        | '8x'
        | '9x'
        | '10x';
      color?: string;
      spin?: boolean;
      pulse?: boolean;
      rotation?: 90 | 180 | 270;
      flip?: 'horizontal' | 'vertical' | 'both';
      className?: string;
      style?: React.CSSProperties;
    }>;

    /** Solid style icons (fas) */
    solid: Record<string, any>;

    /** Regular style icons (far) */
    regular: Record<string, any>;

    /** Brand icons (fab) */
    brands: Record<string, any>;

    /** Commonly used icons for convenience */
    icons: {
      // Navigation
      chevronDown: any;
      chevronUp: any;
      chevronLeft: any;
      chevronRight: any;
      arrowDown: any;
      arrowUp: any;
      arrowLeft: any;
      arrowRight: any;

      // Actions
      times: any;
      check: any;
      plus: any;
      minus: any;
      edit: any;
      trash: any;
      save: any;
      copy: any;

      // Status
      spinner: any;
      exclamation: any;
      info: any;
      warning: any;

      // Trading
      chartLine: any;
      chartBar: any;
      coins: any;
      dollarSign: any;

      // Other
      gear: any;
      user: any;
      search: any;
      filter: any;
      thunderstorm: any;
    };
  };

  jotai: {
    // Type definitions for Jotai
    Atom: any; // Base atom type
    WritableAtom: any; // Writable atom type
    PrimitiveAtom: any; // Primitive atom type

    // Atom creation functions with simplified types for better IntelliSense
    atom: <Value>(
      initialValue:
        | Value
        | ((get: any) => Value)
        | {
            read: (get: any) => Value;
            write?: (get: any, set: any, ...args: any[]) => any;
          },
    ) => any;

    atomWithStorage: <Value>(key: string, initialValue: Value, storage?: any) => any;

    // Hook functions with simplified types
    useAtom: <Value>(atom: any) => [Value, (value: Value | ((prev: Value) => Value)) => void];

    useAtomValue: <Value>(atom: any) => Value;

    useSetAtom: <Value>(atom: any) => (value: Value | ((prev: Value) => Value)) => void;

    /**
     * @deprecated Hands out a live host object, which cannot cross the module
     * sandbox boundary. Use \`getAtomValue\` / \`setAtomValue\` / \`subscribeAtom\`
     * instead — they carry the same three capabilities and keep working once
     * modules run sandboxed.
     */
    getDefaultStore: () => {
      get: <Value>(atom: any) => Value;
      set: <Value>(atom: any, value: Value) => void;
      sub: (atom: any, listener: () => void) => () => void;
    };

    /**
     * Read one of your atoms imperatively, outside a React render.
     * Inside a component prefer \`useAtomValue\`, which re-renders on change.
     */
    getAtomValue: <Value>(atom: any) => Value;

    /**
     * Write one of your atoms imperatively, outside a React render — from a
     * callback on a global module, an event handler, or a timer.
     */
    setAtomValue: <Value>(atom: any, value: Value) => void;

    /** Observe one of your atoms outside React. Returns an unsubscribe. */
    subscribeAtom: (atom: any, listener: () => void) => () => void;

    // Custom helper specific to ModuleAPI
    createStorageAtom: (key: string, defaultValue: any, storage?: any) => any;
  };

  internal: {
    t: (key: string) => string;
    DevTooltip: typeof DevTooltip;
  };
}

// Global api variable is declared in generateMonacoTypes.ts

// Type alias for implementation
export type ModuleAPIImplementation = ModuleAPI;


// Make api and React available globally for custom modules
declare global {
  const api: ModuleAPI;
  const React: typeof import('react');
}

// Export empty to make this a module
export {};
`,eg=n.default.memo(({value:e,onChange:o,language:a="typescript",style:r,readOnly:i=!1,onModelReady:s})=>{let l=(0,n.useRef)(null),d=(0,n.useRef)(null),c=(0,n.useRef)(null),u=(0,n.useRef)(!1),m=(0,n.useRef)([]),p=(0,b.useAtomValue)(ep.globalModuleTypesAtom),y=(0,b.useAtomValue)(ep.monacoEditorKeyAtom),[g,h]=(0,n.useState)(()=>window.__globalModuleTypes?window.__globalModuleTypes:p||"");(0,n.useEffect)(()=>{p&&h(p)},[p]);let f=(0,n.useRef)(`editor-${(0,eu.nanoid)()}`);(0,n.useEffect)(()=>()=>{if(u.current=!0,m.current.forEach(e=>{e&&e.dispose&&e.dispose()}),m.current=[],c.current){let e=c.current.getModel();e&&!e.isDisposed()&&e.dispose(),c.current.dispose(),c.current=null}d.current&&!d.current.isDisposed()&&(d.current.dispose(),d.current=null)},[]);let v=(0,em.useDebouncedCallback)((e,t,n)=>{u.current||!t||t.isDisposed()||((e,t,n)=>{if(!t||t.isDisposed())return;let o=[],a=n.split("\n");e.editor.setModelMarkers(t,"eslint",[]);let r=[];a.forEach((e,t)=>{let n=e.match(/\b(useEffect|useMemo|useCallback)\s*\(/);if(n&&void 0!==n.index){let e=a.slice(t).join("\n"),o=e.match(/\[[^\]]*\]\s*\)/),i=e.match(/\(\s*\([^)]*\)\s*=>\s*\{([^}]+)\}|\(\s*\(\)\s*=>\s*\{([^}]+)\}/),s=[];if(i){let e=(i[1]||i[2]).match(/\b[a-zA-Z_][a-zA-Z0-9_]*\b/g)||[];s.push(...new Set(e))}r.push({hook:n[1],deps:o?o[0].slice(1,-2).split(",").map(e=>e.trim()).filter(Boolean):null,line:t+1,column:n.index+1,variables:s})}}),r.forEach(({hook:t,deps:n,line:a,column:r,variables:i})=>{if("useEffect"===t||"useCallback"===t||"useMemo"===t){if(null===n)o.push({severity:e.MarkerSeverity.Warning,startLineNumber:a,startColumn:r,endLineNumber:a,endColumn:r+t.length,message:`React Hook ${t} is missing a dependency array. This can lead to infinite re-renders.`});else if(0===n.length&&i.length>0){let n=i.filter(e=>e.startsWith("api.")||["props","state","activeSymbol","activeAccount"].includes(e));n.length>0&&o.push({severity:e.MarkerSeverity.Warning,startLineNumber:a,startColumn:r,endLineNumber:a,endColumn:r+t.length,message:`React Hook ${t} has an empty dependency array but uses: ${n.join(", ")}. Add these dependencies or remove the array.`})}}}),e.editor.setModelMarkers(t,"eslint",o)})(e,t,n)},500);(0,n.useEffect)(()=>{if(l.current&&y>0){let e=l.current;try{m.current.forEach(e=>{e&&e.dispose&&e.dispose()}),m.current=[],e.languages.typescript.typescriptDefaults.setExtraLibs([]),e.languages.typescript.javascriptDefaults.setExtraLibs([]);let t="node_modules/@types/api-types/index.d.ts",n="node_modules/@types/global-types/index.d.ts",o="react-types.d.ts",a=e.editor.getModel(e.Uri.parse(`file:///${t}`));a&&a.dispose();let r=e.editor.getModel(e.Uri.parse(`file:///${n}`));r&&r.dispose();let i=e.editor.getModel(e.Uri.parse("file:///global-declaration.d.ts"));i&&i.dispose();let s=e.editor.getModel(e.Uri.parse(`file:///${o}`));s&&s.dispose();let l=window.__globalModuleTypes||p||"declare const global: any;",d=e.languages.typescript.typescriptDefaults.addExtraLib(ey,`file:///${t}`);m.current.push(d);let c=e.languages.typescript.typescriptDefaults.addExtraLib(l,`file:///${n}`);m.current.push(c);let u=e.languages.typescript.typescriptDefaults.addExtraLib("// React types available globally\ndeclare namespace React {\n  type ReactNode = any;\n  type ReactElement = any;\n  type FC = (props: any) => ReactElement | null;\n  type FunctionComponent = FC;\n  \n  // Common style type\n  interface CSSProperties { [key: string]: any }\n  \n  // Base synthetic event\n  interface SyntheticEvent<T = any> {\n    currentTarget: T;\n    target: any;\n    preventDefault(): void;\n    stopPropagation(): void;\n  }\n  \n  // MouseEvent type for event handlers\n  interface MouseEvent<T = HTMLElement> extends SyntheticEvent<T> {\n    clientX: number;\n    clientY: number;\n    pageX: number;\n    pageY: number;\n    screenX: number;\n    screenY: number;\n    altKey: boolean;\n    ctrlKey: boolean;\n    metaKey: boolean;\n    shiftKey: boolean;\n    button: number;\n    buttons: number;\n  }\n  \n  // Common React event types\n  interface ChangeEvent<T = any> extends SyntheticEvent<T> {}\n  interface KeyboardEvent<T = any> extends SyntheticEvent<T> {\n    key: string;\n    code?: string;\n    altKey: boolean;\n    ctrlKey: boolean;\n    metaKey: boolean;\n    shiftKey: boolean;\n  }\n  interface FormEvent<T = any> extends SyntheticEvent<T> {}\n  interface FocusEvent<T = any> extends SyntheticEvent<T> {}\n  \n  // ComponentProps type helper\n  type ComponentProps<T> = T extends ComponentType<infer P> ? P : never;\n  type ComponentType<P = {}> = ComponentClass<P> | FunctionComponent<P>;\n  type ComponentClass<P = {}> = new (props: P) => Component<P>;\n  \n  interface Component<P = {}> {\n    render(): ReactNode;\n  }\n  \n  function useState<T>(initialState: T | (() => T)): [T, (value: T) => void];\n  function useEffect(effect: () => void | (() => void), deps?: readonly any[]): void;\n  function useCallback<T extends (...args: any[]) => any>(callback: T, deps: readonly any[]): T;\n  function useMemo<T>(factory: () => T, deps: readonly any[] | undefined): T;\n  function useRef<T>(initialValue: T): { current: T };\n  const Fragment: any;\n}\n\n// Provide named type exports from the 'react' module for Monaco\ndeclare module 'react' {\n  export type ReactNode = React.ReactNode;\n  export type ReactElement = React.ReactElement;\n  export type FC<P = {}> = React.FC<P>;\n  export type FunctionComponent<P = {}> = React.FunctionComponent<P>;\n  export type CSSProperties = React.CSSProperties;\n  export type SyntheticEvent<T = any> = React.SyntheticEvent<T>;\n  export type ChangeEvent<T = any> = React.ChangeEvent<T>;\n  export type KeyboardEvent<T = any> = React.KeyboardEvent<T>;\n  export type FormEvent<T = any> = React.FormEvent<T>;\n  export type FocusEvent<T = any> = React.FocusEvent<T>;\n  export type MouseEvent<T = any> = React.MouseEvent<T>;\n  const ReactDefault: typeof React;\n  export default ReactDefault;\n  export as namespace React;\n}\n\n// Make React available as a const\ndeclare const React: typeof React;",`file:///${o}`);m.current.push(u)}catch(e){}}},[y,p]);let T=(0,n.useCallback)(e=>{l.current=e;try{if(!e.languages.typescript)return void console.error("monaco.languages.typescript is not available!");e.languages.typescript.typescriptDefaults.setCompilerOptions({target:e.languages.typescript.ScriptTarget.ES2020,allowNonTsExtensions:!0,moduleResolution:e.languages.typescript.ModuleResolutionKind.NodeJs,module:e.languages.typescript.ModuleKind.ESNext,noEmit:!0,esModuleInterop:!0,jsx:e.languages.typescript.JsxEmit.React,jsxFactory:"React.createElement",jsxFragmentFactory:"React.Fragment",jsxImportSource:"react",strict:!1,strictNullChecks:!0,noImplicitAny:!1,skipLibCheck:!0,allowJs:!1,checkJs:!1,lib:["es2020","dom","dom.iterable"]}),e.languages.typescript.typescriptDefaults.setDiagnosticsOptions({noSemanticValidation:!1,noSyntaxValidation:!1,diagnosticCodesToIgnore:[6200,2451,2300]}),m.current.forEach(e=>e?.dispose?.()),m.current=[];let t="node_modules/@types/api-types/index.d.ts",n="node_modules/@types/global-types/index.d.ts",o="react-types.d.ts",a=e.editor.getModel(e.Uri.parse(`file:///${t}`));a&&a.dispose();let r=e.editor.getModel(e.Uri.parse(`file:///${n}`));r&&r.dispose();let i=e.editor.getModel(e.Uri.parse(`file:///${o}`));i&&i.dispose();let s=e.languages.typescript.typescriptDefaults.addExtraLib(ey,`file:///${t}`);m.current.push(s);let l=window.__globalModuleTypes||g||"declare const global: any;",d=e.languages.typescript.typescriptDefaults.addExtraLib(l,`file:///${n}`);m.current.push(d);let c=e.languages.typescript.typescriptDefaults.addExtraLib("declare module 'react/jsx-runtime' {\n  export namespace JSX {\n    interface Element {}\n    interface IntrinsicElements {\n      [elem: string]: any;\n    }\n  }\n  export function jsx(type: any, props: any, key?: any): JSX.Element;\n  export function jsxs(type: any, props: any, key?: any): JSX.Element;\n  export function Fragment(props: any): JSX.Element;\n}\n\n// Provide named type exports from the 'react' module for Monaco\ndeclare module 'react' {\n  export type ReactNode = React.ReactNode;\n  export type ReactElement = React.ReactElement;\n  export type FC<P = {}> = React.FC<P>;\n  export type FunctionComponent<P = {}> = React.FunctionComponent<P>;\n  export type CSSProperties = React.CSSProperties;\n  export type SyntheticEvent<T = any> = React.SyntheticEvent<T>;\n  export type ChangeEvent<T = any> = React.ChangeEvent<T>;\n  export type KeyboardEvent<T = any> = React.KeyboardEvent<T>;\n  export type FormEvent<T = any> = React.FormEvent<T>;\n  export type FocusEvent<T = any> = React.FocusEvent<T>;\n  export type MouseEvent<T = any> = React.MouseEvent<T>;\n  const ReactDefault: typeof React;\n  export default ReactDefault;\n  export as namespace React;\n}\n\n// React namespace available globally\ndeclare namespace React {\n  type ReactNode = any;\n  type ReactElement = any;\n  type FC = (props: any) => ReactElement | null;\n  type FunctionComponent = FC;\n  \n  // Common style type\n  interface CSSProperties { [key: string]: any }\n  \n  interface Component<P = {}> {\n    render(): ReactNode;\n  }\n  \n  // Base synthetic event\n  interface SyntheticEvent<T = any> {\n    currentTarget: T;\n    target: any;\n    preventDefault(): void;\n    stopPropagation(): void;\n  }\n  \n  // MouseEvent type for event handlers\n  interface MouseEvent<T = HTMLElement> extends SyntheticEvent<T> {\n    clientX: number;\n    clientY: number;\n    pageX: number;\n    pageY: number;\n    screenX: number;\n    screenY: number;\n    altKey: boolean;\n    ctrlKey: boolean;\n    metaKey: boolean;\n    shiftKey: boolean;\n    button: number;\n    buttons: number;\n  }\n  \n  // Common React event types\n  interface ChangeEvent<T = any> extends SyntheticEvent<T> {}\n  interface KeyboardEvent<T = any> extends SyntheticEvent<T> {\n    key: string;\n    code?: string;\n    altKey: boolean;\n    ctrlKey: boolean;\n    metaKey: boolean;\n    shiftKey: boolean;\n  }\n  interface FormEvent<T = any> extends SyntheticEvent<T> {}\n  interface FocusEvent<T = any> extends SyntheticEvent<T> {}\n  \n  function createElement(type: any, props?: any, ...children: any[]): ReactElement;\n  function useState<T>(initialState: T | (() => T)): [T, (value: T) => void];\n  function useEffect(effect: () => void | (() => void), deps?: readonly any[]): void;\n  function useCallback<T extends (...args: any[]) => any>(callback: T, deps: readonly any[]): T;\n  function useMemo<T>(factory: () => T, deps: readonly any[] | undefined): T;\n  function useRef<T>(initialValue: T): { current: T };\n  function useContext(context: any): any;\n  function createContext(defaultValue: any): any;\n  \n  interface Context {\n    Provider: any;\n    Consumer: any;\n  }\n  \n  const Fragment: any;\n}\n\n// Make React available as a value\ndeclare const React: typeof React;\n\ndeclare global {\n  namespace JSX {\n    interface Element extends React.ReactElement {}\n    interface ElementClass extends React.Component<any> {\n      render(): React.ReactNode;\n    }\n    interface IntrinsicElements {\n      // HTML elements\n      div: any;\n      span: any;\n      p: any;\n      a: any;\n      button: any;\n      input: any;\n      form: any;\n      h1: any;\n      h2: any;\n      h3: any;\n      h4: any;\n      h5: any;\n      h6: any;\n      img: any;\n      ul: any;\n      ol: any;\n      li: any;\n      table: any;\n      thead: any;\n      tbody: any;\n      tr: any;\n      td: any;\n      th: any;\n      label: any;\n      select: any;\n      option: any;\n      textarea: any;\n      br: any;\n      hr: any;\n      style: any;\n      section: any;\n      article: any;\n      nav: any;\n      header: any;\n      footer: any;\n      main: any;\n      aside: any;\n      // Allow any other elements\n      [elem: string]: any;\n    }\n  }\n  var React: typeof import('react');\n}",`file:///${o}`);m.current.push(c)}catch(e){}},[g]),S=(0,n.useCallback)((t,n)=>{l.current=n,c.current=t;let o=t.getModel();if(!o)return void console.error("No model found for editor!");if(d.current=o,"typescript"===a&&!o.uri.path.endsWith(".tsx")){let e=n.Uri.parse(`file:///${f.current}-${(0,eu.nanoid)()}.tsx`),a=n.editor.createModel(o.getValue(),"typescript",e);return t.setModel(a),o.dispose(),d.current=a,s?.(n,a),()=>{a&&!a.isDisposed()&&a.dispose()}}s?.(n,o),u.current||v(n,o,e),u.current||!o||o.isDisposed()||o.getLanguageId()===a||n.editor.setModelLanguage(o,a);let r=setTimeout(()=>{if(!(u.current||!o||o.isDisposed()))try{let e=o.getPositionAt(0);o.applyEdits([{range:new n.Range(e.lineNumber,e.column,e.lineNumber,e.column),text:"",forceMoveMarkers:!1}])}catch(e){}},200);return()=>clearTimeout(r)},[a,v,e,s]),C=(0,n.useCallback)(e=>{void 0!==e&&(o(e),!u.current&&l.current&&d.current&&!d.current.isDisposed()&&v(l.current,d.current,e))},[o,v]);return(0,t.jsx)("div",{style:{height:"100%",width:"100%",...r},children:(0,t.jsx)(n.Suspense,{fallback:(0,t.jsx)("div",{style:{height:"100%",display:"flex",alignItems:"center",justifyContent:"center",color:"#999"},children:"Loading editor..."}),children:(0,t.jsx)(ec.MonacoOverlayEditor,{height:"100%",language:a,theme:"vs-dark",value:e,onChange:C,beforeMount:T,onMount:S,path:"typescript"===a?`file:///${f.current}.tsx`:`file:///${f.current}.ts`,options:{minimap:{enabled:!1},fontSize:14,fontFamily:'Monaco, Consolas, "Courier New", monospace',automaticLayout:!0,wordWrap:"on",scrollBeyondLastLine:!1,readOnly:i,fixedOverflowWidgets:!0}},y)})})});var eb=e.i(484562);let eh=()=>{let[e,o]=(0,n.useState)(""),[a,r]=(0,n.useState)(!1),i=(0,n.useRef)("custom-user-css-preview");(0,n.useEffect)(()=>{let e=localStorage.getItem("custom-css")||"",t=e&&""!==e.trim()?e:ed;o(t);let n=document.createElement("style");n.id=i.current,n.textContent=t,document.head.appendChild(n);let a=document.getElementById("custom-user-css");return a||((a=document.createElement("style")).id="custom-user-css",document.head.appendChild(a)),a.textContent=t,()=>{let e=document.getElementById(i.current);e&&e.remove()}},[]);let s=(0,n.useMemo)(()=>e=>{let t=document.getElementById(i.current);t||((t=document.createElement("style")).id=i.current,document.head.appendChild(t)),t.textContent=e},[]),l=(0,n.useCallback)(e=>{o(e),r(!0),s(e)},[s]),d=(0,n.useCallback)(()=>{try{localStorage.setItem("custom-css",e);let t=document.getElementById("custom-user-css");e&&""!==e.trim()?(t||((t=document.createElement("style")).id="custom-user-css",document.head.appendChild(t)),t.textContent=e):t&&t.remove(),r(!1),v.toast.success("Global CSS saved")}catch(e){console.error("Failed to save CSS",e),v.toast.error("Failed to save CSS")}},[e]),c=(0,n.useCallback)(()=>{o(""),r(!0),s("");let e=document.getElementById("custom-user-css");e&&e.remove()},[s]),u=(0,n.useCallback)(()=>{o(ed),r(!0),s(ed);let e=document.getElementById("custom-user-css");e||((e=document.createElement("style")).id="custom-user-css",document.head.appendChild(e)),e.textContent=ed},[s]);return(0,t.jsxs)("div",{className:eb.default.container,children:[(0,t.jsxs)("div",{children:[(0,t.jsx)("h4",{className:eb.default.header,children:"Global CSS"}),(0,t.jsx)("span",{className:eb.default.description,children:"Styles here are applied across the app. Saved to your device."})]}),(0,t.jsxs)("div",{className:eb.default.actions,children:[(0,t.jsx)(k.Button,{type:a?"primary":"default",onClick:d,children:"Save"}),(0,t.jsx)(k.Button,{onClick:c,children:"Clear"}),(0,t.jsx)(k.Button,{onClick:u,children:"Use Default"})]}),(0,t.jsx)("div",{className:eb.default.editorContainer,children:(0,t.jsx)(eg,{value:e,onChange:l,language:"css",style:{height:"100%"}})})]})};var ef=e.i(372319),ev=e.i(182413),eT=e.i(54553),eS=e.i(860407),eC=e.i(141992),ek=e.i(186227),eO=e.i(185842),ex=e.i(702127);let ew=({runtimeMode:e,syncPolicy:n,pendingServerDelete:o})=>{let{t:a}=(0,f.useTranslation)(),r=(({runtimeMode:e,syncPolicy:t,pendingServerDelete:n=!1})=>{let o=(0,eO.normalizeModuleSyncPolicy)(t,e);return n?{labelKey:"trade.module-runtime-pending-server-delete",label:"Pending server delete",detailKey:"trade.module-runtime-pending-server-delete-detail",detail:"Local eval is saved; removing the old synced server copy.",tone:"warning"}:e===ek.LEGACY_MODULE_RUNTIME_MODE?{labelKey:"trade.module-runtime-local-eval",label:"Local eval",detailKey:"trade.module-runtime-local-eval-detail",detail:"Runs without sandbox, stays on this device, and is hidden from sync, MCP, and marketplace.",tone:"warning"}:e===ek.SANDBOX_MODULE_RUNTIME_MODE&&o===eO.LOCAL_ONLY_MODULE_SYNC_POLICY?{labelKey:"trade.module-runtime-sandbox-local",label:"Sandbox local",detailKey:"trade.module-runtime-sandbox-local-detail",detail:"Runs in the sandbox but is not synced to other devices or MCP.",tone:"info"}:{labelKey:"trade.module-runtime-sandbox-synced",label:"Sandbox synced",detailKey:"trade.module-runtime-sandbox-synced-detail",detail:"Runs in the sandbox and is available to sync, MCP, and marketplace flows.",tone:"success"}})({runtimeMode:e,syncPolicy:n,pendingServerDelete:o}),i=a(r.labelKey,r.label),s=a(r.detailKey,r.detail);return(0,t.jsx)("span",{className:ex.default.badge,"data-tone":r.tone,title:s,children:i})};var eP=e.i(60863),eA=e.i(481899),eE=e.i(59243);let eM=`// Global Module - Shared state and utilities for all custom modules
// This code runs once and is available to all custom modules via 'global' import
// TypeScript types are automatically extracted for IntelliSense!
//
// TIP: For complex types, define 'type GlobalType = {...}' at the top of this file
// and it will be used directly instead of parsing your exports!

// Example: Create shared state with TypeScript types
const counterAtom = api.jotai.atom(0);

export type CustomOptions = {
  autoTrade: boolean;
  riskLevel: number;
}

export const defaultOptions = {
  autoTrade: false,
  riskLevel: 1,
}

const configAtom = api.jotai.createStorageAtom('custom-options', defaultOptions)

// Example: Shared utility functions with proper typing
export const utils = {
  // Format price with proper decimals
  formatPrice: (price: number, decimals: number = 2): string => {
    return price.toFixed(decimals);
  },
};

// Example: Shared hooks with proper return types
export const hooks = {
  // Hook to use shared counter
  useSharedCounter: (): [number, (v: number) => void] => {
    return api.jotai.useAtom(counterAtom)
  },

  // Hook to use shared settings
  useSharedSettings: (): [CustomOptions, (v: CustomOptions) => void] => {
    return api.jotai.useAtom(configAtom)
  },
};

// Example: Test Component using Ant Design
const { Card, Space, Typography } = api.ui;
const { Text: AntText } = Typography;

export const TestComponent = () => {
  return (
    <Card title='Using Typed Hooks' size='small'>
      <Space orientation='vertical' style={{ width: '100%' }}>
        <div>
          <AntText strong>Test Component</AntText>
        </div>
      </Space>
    </Card>
  );
};

// Example: Shared constants with literal types
export const constants = {
  MAX_POSITION_SIZE: 50000,
  MIN_POSITION_SIZE: 1,
  DEFAULT_LEVERAGE: 10,
  RISK_LEVELS: {
    LOW: 1,
    MEDIUM: 2,
    HIGH: 5,
  },
};

// Example: TypeScript types (these will appear in IntelliSense!)
export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

// Example: Class with methods
export class RiskManager {
  private maxRiskPercent: number;

  constructor(maxRisk: number = 2) {
    this.maxRiskPercent = maxRisk;
  }

  calculateStopLoss(entryPrice: number, riskAmount: number): number {
    return entryPrice * (1 - riskAmount / 100);
  }

  isRiskAcceptable(riskPercent: number): boolean {
    return riskPercent <= this.maxRiskPercent;
  }
}
`,eR=()=>{let{t:e}=(0,f.useTranslation)(),{confirm:o,ConfirmModal:a}=(0,N.useConfirmModal)(),[r,i]=(0,ef.useAtom)(ep.globalModuleCodeAtom),[,s]=(0,ef.useAtom)(ep.globalModuleHostExecutionAtom),[,l]=(0,ef.useAtom)(ep.globalModuleTypesAtom),[,d]=(0,ef.useAtom)(ep.monacoEditorKeyAtom),[c,u]=(0,n.useState)(r||eM),[m,p]=(0,n.useState)(null),[y,g]=(0,n.useState)(!1),[b,h]=(0,n.useState)(!1),[T,S]=(0,n.useState)(!1),[C,O]=(0,n.useState)(!1),[x,w]=(0,n.useState)(!1);(0,n.useEffect)(()=>{(async()=>{try{w((0,eA.getTombstones)().some(({id:e})=>e===eT.GLOBAL_MODULE_SYNC_ID));let e=await eP.moduleStorage.getGlobalModule();if(e&&e.code){u(e.code),i(e.code),S(e.runtime_mode===ek.LEGACY_MODULE_RUNTIME_MODE),O(e.runtime_mode===ek.LEGACY_MODULE_RUNTIME_MODE),s(e.runtime_mode===ek.LEGACY_MODULE_RUNTIME_MODE);let t=(0,eS.extractGlobalModuleTypes)(e.code);l(t)}else{let e=r||eM;if(u(e),S(!1),O(!1),s(!1),!r){let e=(0,eS.extractGlobalModuleTypes)(eM);l(e)}}}catch(e){console.error("Failed to load global module:",e),u(r||eM)}g(!1),p(null)})()},[r,i,s,l]);let P=(0,n.useCallback)(e=>{u(e),g(!0),p(null)},[]),A=(0,n.useCallback)(e=>{S(e),g(c!==r||e!==C)},[r,c,C]),M=(0,n.useCallback)(t=>{!t||C?A(t):o({title:e("trade.global-module-run-without-sandbox-title"),content:e("trade.global-module-run-without-sandbox-confirm"),okText:e("trade.module-run-without-sandbox"),cancelText:e("trade.cancel"),onOk:()=>A(!0)})},[A,o,C,e]),R=(0,n.useCallback)(async()=>{h(!0);try{let t=(0,eS.extractGlobalModuleTypes)(c);if(await eP.moduleStorage.saveGlobalModule(c,"Shared state and utilities for all custom modules","1.0.0",T?ek.LEGACY_MODULE_RUNTIME_MODE:ek.SANDBOX_MODULE_RUNTIME_MODE),w((0,eA.getTombstones)().some(({id:e})=>e===eT.GLOBAL_MODULE_SYNC_ID)),i(c),s(T),l(t),window.__globalModuleTypes=t,T){let{compiled:e,error:t}=await (0,ep.transpileGlobalModuleCode)(c);if(!t&&e){let t=(0,eC.createModuleAPI)(),n=window.__globalModule,o=n?.stateRef||{},a=n?.stateSettersRef||new Map;t.createGlobalState=(e,t)=>{if(e in o)return[o[e],a.get(e)||(()=>{})];let n=t=>{o[e]="function"==typeof t?t(o[e]):t};return a.set(e,n),o[e]=t,[t,n]},t.getGlobalState=e=>e?o[e]:{...o};let{exports:r,error:i}=(0,ep.executeGlobalModuleCode)(e,t);i||(window.__globalModuleExports=r||{},window.__globalModule={exports:r||{},state:o,stateRef:o,stateSettersRef:a,initialized:!0},window.global=r||{})}}else window.global={},delete window.__globalModule,delete window.__globalModuleExports,delete window.__globalModuleState;setTimeout(()=>{d(e=>e+1)},10),g(!1),O(T),p(null),v.toast.success(e("trade.global-module-save-success"))}catch(t){p(t.message||e("trade.global-module-save-failed")),v.toast.error(t.message||e("trade.global-module-save-failed"))}finally{h(!1)}},[c,T,d,i,s,l,e]),F=(0,n.useCallback)(()=>{u(eM),g(!0),p(null)},[]);return(0,n.useEffect)(()=>{let e=e=>{(e.metaKey||e.ctrlKey)&&"s"===e.key&&(e.preventDefault(),e.stopPropagation(),b||R())};return document.addEventListener("keydown",e,!0),()=>{document.removeEventListener("keydown",e,!0)}},[R,b]),(0,t.jsxs)("div",{className:eE.default.container,children:[(0,t.jsxs)("div",{className:eE.default.header,children:[(0,t.jsxs)("div",{className:eE.default.headerRow,children:[(0,t.jsx)("h5",{className:eE.default.title,children:e("trade.global-module-header")}),(0,t.jsxs)("div",{className:eE.default.actions,children:[(0,t.jsx)(ew,{runtimeMode:T?ek.LEGACY_MODULE_RUNTIME_MODE:ek.SANDBOX_MODULE_RUNTIME_MODE,syncPolicy:T?eO.LOCAL_ONLY_MODULE_SYNC_POLICY:eO.SYNCED_MODULE_SYNC_POLICY,pendingServerDelete:x}),(0,t.jsxs)("div",{className:eE.default.runtimeToggle,children:[(0,t.jsx)("span",{children:e("trade.module-run-without-sandbox")}),(0,t.jsx)(E.Switch,{checked:T,onChange:M,size:"small"})]}),(0,t.jsx)(k.Button,{onClick:F,disabled:b,children:e("trade.global-module-reset-to-default")}),(0,t.jsx)(k.Button,{type:"primary",onClick:R,loading:b,children:e("trade.global-module-save",{shortcut:(0,I.getSaveShortcut)()})})]})]}),(0,t.jsx)(ev.Alert,{className:eE.default.infoAlert,message:e("trade.global-module-description"),description:(0,t.jsxs)("div",{className:eE.default.instructionList,children:[(0,t.jsxs)("span",{children:["• ",e("trade.global-module-instruction-export")]}),(0,t.jsxs)("span",{children:["• ",e("trade.global-module-instruction-import")]}),(0,t.jsxs)("span",{children:["• ",e("trade.global-module-instruction-fallback")]})]}),type:"info",showIcon:!0}),T&&(0,t.jsx)(ev.Alert,{className:eE.default.runtimeWarning,message:e("trade.global-module-run-without-sandbox-warning"),description:e("trade.global-module-run-without-sandbox-warning-detail"),type:"warning",showIcon:!0})]}),m&&(0,t.jsx)(ev.Alert,{className:eE.default.errorAlert,message:e("trade.global-module-error-title"),description:m,type:"error",showIcon:!0,closable:!0,onClose:()=>p(null)}),(0,t.jsx)("div",{className:eE.default.editorContainer,children:(0,t.jsx)(eg,{value:c,onChange:P,language:"typescript"})}),(0,t.jsx)(a,{})]})};var eF=e.i(243354),e_=e.i(149192),eN=e.i(430378),eN=eN,eI=e.i(661088);let eL=({logs:e,onClear:o,onClose:a})=>{let{t:r}=(0,f.useTranslation)(),i=(0,n.useRef)(null);return(0,n.useEffect)(()=>{i.current?.scrollIntoView({behavior:"smooth"})},[e]),(0,t.jsxs)("div",{className:eI.default.console,children:[(0,t.jsxs)("div",{className:eI.default.header,children:[(0,t.jsx)("span",{children:r("trade.custom-module-console")}),(0,t.jsxs)("div",{className:eI.default.headerActions,children:[(0,t.jsx)(k.Button,{size:"small",icon:(0,t.jsx)(eN.default,{}),onClick:o,children:r("trade.custom-module-console-clear")}),a&&(0,t.jsx)(k.Button,{size:"small",icon:(0,t.jsx)(e_.CloseOutlined,{}),onClick:a})]})]}),(0,t.jsxs)("div",{className:eI.default.content,children:[0===e.length?(0,t.jsx)("div",{className:eI.default.empty,children:r("trade.custom-module-console-empty")}):e.map((e,n)=>(0,t.jsxs)("div",{className:`${eI.default.entry} ${(e=>{switch(e){case"error":return eI.default.error;case"warn":return eI.default.warn;case"info":return eI.default.info;default:return eI.default.log}})(e.type)}`,children:[(0,t.jsx)("span",{className:eI.default.time,children:new Date(e.timestamp).toLocaleTimeString()}),(0,t.jsx)("span",{className:eI.default.message,children:e.args.map(e=>(e=>{if(null===e)return"null";if(void 0===e)return"undefined";if("string"==typeof e)return e;if("number"==typeof e||"boolean"==typeof e)return String(e);if("object"==typeof e)try{return JSON.stringify(e,null,2)}catch{return"[Object]"}return String(e)})(e)).join(" ")})]},n)),(0,t.jsx)("div",{ref:i})]})]})};var eD=e.i(420811),eB=e.i(662879),ez=e.i(535407);e.i(732383);var ej=e.i(778641);let eU=({moduleId:e,savedCode:n})=>{let{t:o}=(0,f.useTranslation)(),a=(0,b.useAtomValue)(ez.moduleScreenStatusAtom),r=(0,b.useAtomValue)(eD.moduleBackupStateAtom),i=(0,b.useAtomValue)(eB.moduleDraftIdsAtom),s=e?a[e]:void 0,l=e=>void 0===n||(0,ej.hashModuleCode)(n)===e,d=s&&"passed"!==s.state&&l(s.codeHash)?s:void 0,c=void 0!==e&&i.has(e);if(!d){let n=e?r[e]:void 0;return c?(0,t.jsx)(ev.Alert,{type:"warning",showIcon:!0,"data-testid":"module-draft-notice",message:o("trade.module-draft-uncommitted")}):n&&l(n.codeHash)?(0,t.jsx)(ev.Alert,{type:"live"===n.state?"success":"info",showIcon:!0,"data-testid":"module-backup-notice",message:"live"===n.state?o("trade.module-backup-live","Backed up"):o("trade.module-backup-pending","Saving to your account...")}):null}return"blocked"===d.state?(0,t.jsx)(ev.Alert,{type:"error",showIcon:!0,"data-testid":"module-screen-notice",message:o("trade.module-screen-blocked"),description:d.reason??o("trade.module-screen-blocked-detail")}):"local-only"===d.state?(0,t.jsx)(ev.Alert,{type:"warning",showIcon:!0,"data-testid":"module-screen-notice",message:o("trade.module-screen-local-only"),description:d.reason?`${o("trade.module-screen-local-only-detail")} ${d.reason}`:o("trade.module-screen-local-only-detail")}):(0,t.jsx)(ev.Alert,{type:"info",showIcon:!0,"data-testid":"module-screen-notice",message:o("trade.module-screen-unavailable"),description:o("trade.module-screen-unavailable-detail")})};var eH=e.i(697040),e$=e.i(540612);n.default.memo(({items:e,activeSection:n,onItemClick:o})=>{let{t:a}=(0,f.useTranslation)(),r=(0,x.useOverlayEnvironment)();return(0,t.jsxs)("div",{className:e$.default.tocContainer,children:[(0,t.jsx)("h3",{className:e$.default.tocHeading,children:a("trade.module-table-of-contents")}),e.map((e,a)=>(0,t.jsxs)("div",{className:e$.default.tocItem,style:{paddingLeft:`${(e.level-1)*16}px`,color:n===e.id?"#569cd6":"#cccccc"},onClick:()=>{let t=r.document.getElementById(e.id);t&&(t.scrollIntoView({behavior:"smooth",block:"start"}),o(e.id))},onMouseEnter:e=>{e.currentTarget.style.color="#569cd6"},onMouseLeave:t=>{t.currentTarget.style.color=n===e.id?"#569cd6":"#cccccc"},children:[1===e.level&&"# ",2===e.level&&"## ",3===e.level&&"### ",e.text]},`${e.id}-${a}`))]})}).displayName="TableOfContents";let eq=n.default.memo(({mode:e="module",onClose:D,onModuleSaved:B,onModuleChange:z,initialModuleId:j,hideSelectors:U=!1,reservedModuleMetadata:H,initialCode:$,initialName:q,onHotkeySave:G,isClickHotkey:W=!1,onClickHotkeyChange:Y})=>{let{t:V}=(0,f.useTranslation)(),K=(0,x.useOverlayEnvironment)(),{confirm:Q,ConfirmModal:X}=(0,N.useConfirmModal)(),J="hotkey"===e,Z=J?W?er:ea:eH.MODULE_TEMPLATES,[ee,et]=(0,n.useState)(null),[en,eo]=(0,n.useState)({name:H?.name||q||"",description:H?.description||""}),ed=J?W?Z.clickPriceLog:Z.marketBuy:Z.basic,[ec,eu]=(0,n.useState)($||ed.code),[em,ep]=(0,n.useState)($||ed.code),[ey,eb]=(0,n.useState)(!1),[ef,ev]=(0,n.useState)(!1),[eT,eS]=(0,n.useState)(!1),[eC,ex]=(0,n.useState)(0),[eP,eE]=(0,n.useState)([]),[eM,e_]=(0,n.useState)(()=>new Set),[eN,eI]=(0,n.useState)(!1),[eD,eB]=(0,n.useState)([]),[ez,ej]=(0,n.useState)(!0),[eq,eG]=(0,n.useState)(150),[eW,eY]=(0,n.useState)(!1),[eV,eK]=(0,n.useState)(null),[eQ,eX]=(0,n.useState)({name:"",description:""}),[eJ,eZ]=(0,n.useState)(!1),[e0,e1]=(0,n.useState)(!1),[e2,e7]=(0,n.useState)(!1),[e4,e5]=(0,n.useState)(null),[e3,e6]=(0,n.useState)(null),[e8,e9]=(0,n.useState)(eH.MODULE_TEMPLATES.basic.code),[te,tt]=(0,n.useState)(!1),tn=(0,n.useRef)(null),to=(0,n.useRef)(null),[ta,tr]=(0,n.useState)(!1),ti=(0,h.useSetAtom)(S.testingHotkeyCodeAtom),ts=(0,b.useAtomValue)(S.testingHotkeyResultAtom),tl=(0,h.useSetAtom)(S.testingHotkeyResultAtom),td=(0,n.useRef)(!1),tc=(0,n.useCallback)(e=>{eX(t=>({name:e.target.value,description:t.description}))},[]),tu=(0,n.useCallback)(e=>{eX(t=>({name:t.name,description:e.target.value}))},[]),tm=(0,n.useCallback)(e=>{eo(t=>({name:e.target.value,description:t.description}))},[]),tp=(0,n.useCallback)(e=>{eo(t=>({name:t.name,description:e.target.value}))},[]),ty=(0,n.useRef)(void 0);(0,n.useEffect)(()=>()=>ty.current?.(),[]);let tg=(0,n.useCallback)(e=>{e.preventDefault(),ty.current?.();let t=e.currentTarget.ownerDocument,n=t.defaultView,o=e.clientY,a=t.body.style.cursor,r=t.body.style.userSelect,i=e=>eG(Math.min(600,Math.max(100,eq+o-e.clientY))),s=()=>{t.body.style.cursor=a,t.body.style.userSelect=r,t.removeEventListener("mousemove",i),t.removeEventListener("mouseup",s),n.removeEventListener("blur",s),ty.current=void 0};ty.current=s,t.body.style.cursor="ns-resize",t.body.style.userSelect="none",t.addEventListener("mousemove",i),t.addEventListener("mouseup",s),n.addEventListener("blur",s)},[eq]);(0,n.useEffect)(()=>{eW&&tn.current&&setTimeout(()=>{tn.current?.focus()},100)},[eW]),(0,n.useEffect)(()=>{eN&&to.current&&setTimeout(()=>{to.current?.focus()},100)},[eN]),(0,n.useEffect)(()=>{if(J&&!td.current&&ts&&ta){if(td.current=!0,"error"===ts.type)v.toast.error(`Test failed: ${ts.message}`),tr(!1),ti(null),tl(null),td.current=!1;else if("callback"===ts.type){let e=ts.callback;(async()=>{try{if(W){let t=(0,g.getDefaultStore)().get(C.activeAccountAtom),n=(0,g.getDefaultStore)().get(C.activeSymbolAtom),o=(0,L.getTicker)(n,t)?.last;await e(o,n,t),v.toast.success(`Test executed successfully with price: $${o?.toFixed(2)}, symbol: ${n}, account: ${t}`)}else await e(),v.toast.success("Test executed successfully!")}catch(e){console.error("Test execution error:",String(e)),v.toast.error(`Test failed: ${String(e)}`)}finally{tr(!1),ti(null),tl(null),td.current=!1}})()}}},[J,ts,ta,W]);let tb=(0,n.useCallback)(async()=>{let e=await es.CustomModuleRegistry.getAllModules(),t=["Global Module","Override"];eE(e.filter(e=>!t.some(t=>e.name?.startsWith(t)))),e_(new Set((0,eA.getTombstones)().map(({id:e})=>e)))},[]);(0,n.useEffect)(()=>{let e=console.error;return console.error=(...t)=>{e(...t),eB(e=>[...e,{type:"error",args:t,timestamp:Date.now()}])},()=>{console.error=e}},[]);let th=(0,n.useCallback)((e,t)=>{eB(n=>[...n,{type:e,args:t,timestamp:Date.now()}])},[]),tf=(0,n.useCallback)(()=>{eB([])},[]);(0,n.useEffect)(()=>{(async()=>{let e=await es.CustomModuleRegistry.getAllModules(),t=["Global Module","Override"];eE(e.filter(e=>!t.some(t=>e.name?.startsWith(t))))})()},[]),(0,n.useEffect)(()=>{(async()=>{if(j){let e=await es.CustomModuleRegistry.getModule(j);if(e){let t=""===e.code&&$?$:e.code;eu(t),e9(t),j.startsWith("temp-")?(ep(""),eS(!0),et(null),eb(!1),ev(!1),eo({name:"",description:""}),tf(),z?.(null)):(ep(e.code),eb(e.metadata.runtimeMode===ek.LEGACY_MODULE_RUNTIME_MODE),ev(e.metadata.runtimeMode===ek.LEGACY_MODULE_RUNTIME_MODE),eS(""===e.code&&!!$),tf(),et({id:j,name:e.metadata.name,description:e.metadata.description||"",code:e.code,createdAt:new Date(e.metadata.created),updatedAt:new Date(e.metadata.updated),runtimeMode:e.metadata.runtimeMode,syncPolicy:e.metadata.syncPolicy,approvedRpcVerbs:e.metadata.approvedRpcVerbs}),eo({name:e.metadata.name,description:e.metadata.description||""})),ex(e=>e+1)}}})()},[j,$,tf,z]),(0,n.useEffect)(()=>{ee&&z?.({id:ee.id,name:ee.name})},[ee,z]);let tv=(0,n.useCallback)(e=>{eu(e),eS(e!==em||ey!==ef),tt(e!==e8)},[em,e8,ey,ef]),tT=(0,n.useCallback)(e=>{let t=()=>{eb(e),eS(ec!==em||e!==ef)};e?Q({title:V("trade.module-run-without-sandbox-title"),content:V("trade.module-run-without-sandbox-confirm"),okText:V("trade.module-run-without-sandbox"),cancelText:V("trade.cancel"),onOk:t}):t()},[ec,em,ef,Q,V]),tS=(0,n.useCallback)(()=>{e9(ec),tt(!1),ex(e=>e+1),v.toast.success(V("trade.module-preview-refreshed"))},[ec,V]),tC=(0,n.useCallback)(async()=>{if(ee&&ee.name&&!ee.id.startsWith("temp-")){let e={id:ee.id,name:ee.name,description:ee.description,code:ec,createdAt:ee.createdAt,updatedAt:new Date};try{let t=ee?.id?await es.CustomModuleRegistry.getModule(ee.id):null,n=t?.metadata?.author;await es.CustomModuleRegistry.registerModule(e.id,e.code,{name:e.name,description:e.description,author:n,runtimeMode:ey?ek.LEGACY_MODULE_RUNTIME_MODE:ek.SANDBOX_MODULE_RUNTIME_MODE,created:e.createdAt.getTime(),updated:e.updatedAt.getTime()}),v.toast.success(V("trade.custom-module-save-success")),ep(ec),ev(ey),e9(ec),eS(!1),tt(!1),await tb(),et({...e,runtimeMode:ey?ek.LEGACY_MODULE_RUNTIME_MODE:ek.SANDBOX_MODULE_RUNTIME_MODE,syncPolicy:ey?eO.LOCAL_ONLY_MODULE_SYNC_POLICY:eO.SYNCED_MODULE_SYNC_POLICY,approvedRpcVerbs:t?.metadata?.approvedRpcVerbs??null}),B?.(e.id),z?.({id:e.id,name:e.name})}catch(e){console.error("Failed to save module:",e),v.toast.error(V("trade.module-save-failed"))}}else eI(!0)},[ec,ee,tb,B,z,ey,V]);(0,n.useEffect)(()=>{let e=async()=>{if(ee&&!await es.CustomModuleRegistry.getModule(ee.id)){let e=eH.MODULE_TEMPLATES.basic;eu(e.code),ep(e.code),eS(!1),ex(e=>e+1),et(null),eb(!1),ev(!1),eo({name:"",description:""}),z?.(null),tf(),v.toast.warn(V("trade.custom-module-deleted-warning"))}},t=es.CustomModuleRegistry.subscribe(e);return()=>{t()}},[ee,z,tf,V]);let tk=(0,n.useCallback)(async()=>{let e=H||en;if(!e.name)return void v.toast.error(V("trade.custom-module-name-required"));e1(!0);let t=await es.CustomModuleRegistry.getAllModules();if(!H&&t.find(t=>t.name.toLowerCase()===e.name.toLowerCase()&&t.id!==ee?.id)){v.toast.error(V("trade.custom-module-name-exists")),e1(!1);return}let n={id:ee?.id?.startsWith("temp-")?(0,T.v4)():ee?.id||(0,T.v4)(),name:e.name,description:e.description,code:ec,createdAt:ee?.createdAt||new Date,updatedAt:new Date};try{let e=ee?.id?await es.CustomModuleRegistry.getModule(ee.id):null,t=H?.author||e?.metadata?.author;await es.CustomModuleRegistry.registerModule(n.id,n.code,{name:n.name,description:n.description,author:t,runtimeMode:ey?ek.LEGACY_MODULE_RUNTIME_MODE:ek.SANDBOX_MODULE_RUNTIME_MODE,created:n.createdAt.getTime(),updated:n.updatedAt.getTime()}),ee?.id?.startsWith("temp-")&&n.id!==ee.id&&es.CustomModuleRegistry.deleteModule(ee.id),v.toast.success(V("trade.module-saved-successfully")),eI(!1),ep(ec),ev(ey),e9(ec),eS(!1),tt(!1),et({...n,runtimeMode:ey?ek.LEGACY_MODULE_RUNTIME_MODE:ek.SANDBOX_MODULE_RUNTIME_MODE,syncPolicy:ey?eO.LOCAL_ONLY_MODULE_SYNC_POLICY:eO.SYNCED_MODULE_SYNC_POLICY,approvedRpcVerbs:e?.metadata?.approvedRpcVerbs??null}),z?.({id:n.id,name:n.name}),await tb(),B?.(n.id)}catch(e){console.error("Failed to save module:",e),v.toast.error("Failed to save module. Please try again.")}finally{e1(!1)}},[ec,ee,en,H,tb,B,z,ey,V]),tO=(0,n.useCallback)(e=>{let t=async()=>{e6(e);try{let t=await es.CustomModuleRegistry.getModule(e);if(t){if(eu(t.code),e9(t.code),tt(!1),e.startsWith("temp-"))ep(""),eS(!0),et(null),eb(!1),ev(!1),eo({name:"",description:""}),tf(),v.toast.info(V("trade.module-template-loaded")),z?.(null);else{ep(t.code),eb(t.metadata.runtimeMode===ek.LEGACY_MODULE_RUNTIME_MODE),ev(t.metadata.runtimeMode===ek.LEGACY_MODULE_RUNTIME_MODE),eS(!1),tf(),v.toast.success(V("trade.module-loaded"));let n={id:e,name:t.metadata.name,description:t.metadata.description||"",code:t.code,createdAt:new Date(t.metadata.created),updatedAt:new Date(t.metadata.updated),runtimeMode:t.metadata.runtimeMode,syncPolicy:t.metadata.syncPolicy,approvedRpcVerbs:t.metadata.approvedRpcVerbs};et(n),eo({name:t.metadata.name,description:t.metadata.description||""}),z?.({id:e,name:t.metadata.name})}ex(e=>e+1)}}catch(e){console.error("Failed to load module:",e),v.toast.error(V("trade.module-load-failed"))}finally{e6(null)}};eT?Q({title:V("trade.module-unsaved-changes"),content:V("trade.module-unsaved-changes-content"),onOk:t}):t()},[eT,tf,V,z,Q]),tx=(0,n.useCallback)(e=>{Q({title:V("trade.module-delete-title"),content:V("trade.module-delete-content"),onOk:async()=>{e5(e);try{if(await es.CustomModuleRegistry.deleteModule(e),await tb(),v.toast.success(V("trade.module-deleted")),ee?.id===e){let e=eH.MODULE_TEMPLATES.basic;eu(e.code),ep(e.code),eS(!1),ex(e=>e+1),et(null),eo({name:"",description:""}),z?.(null),tf()}}catch(e){console.error("Failed to delete module:",e),v.toast.error(V("trade.module-delete-failed"))}finally{e5(null)}}})},[Q,V,tb,ee?.id,z,tf]),tw=(0,n.useCallback)(async()=>{if(ee){e7(!0);try{let e=await es.CustomModuleRegistry.getAllModules(),t=new Set(e.map(e=>e.name.toLowerCase())),n=(0,T.v4)(),o=((e,t)=>{let n,o,a=(n=" (Sandbox copy)",o=e.slice(0,Math.max(1,120-n.length)).trimEnd(),`${o}${n}`);if(!t.has(a.toLowerCase()))return a;for(let n=2;n<=20;n+=1){let o=` (Sandbox copy ${n})`,a=e.slice(0,Math.max(1,120-o.length)).trimEnd(),r=`${a}${o}`;if(!t.has(r.toLowerCase()))return r}return`${e.slice(0,113).trimEnd()} (Copy)`})(ee.name,t),a=Date.now();await es.CustomModuleRegistry.registerModule(n,ec,{name:o,description:ee.description,runtimeMode:ek.SANDBOX_MODULE_RUNTIME_MODE,syncPolicy:eO.SYNCED_MODULE_SYNC_POLICY,approvedRpcVerbs:null,created:a,updated:a});let r={id:n,name:o,description:ee.description,code:ec,createdAt:new Date(a),updatedAt:new Date(a),runtimeMode:ek.SANDBOX_MODULE_RUNTIME_MODE,syncPolicy:eO.SYNCED_MODULE_SYNC_POLICY,approvedRpcVerbs:null};et(r),eo({name:o,description:ee.description||""}),eb(!1),ev(!1),ep(ec),e9(ec),eS(!1),tt(!1),await tb(),B?.(n),z?.({id:n,name:o}),v.toast.success(V("trade.module-sandbox-copy-created"))}catch(e){console.error("Failed to create sandbox copy:",e),v.toast.error(V("trade.module-sandbox-copy-failed"))}finally{e7(!1)}}},[ec,ee,z,B,tb]),tP=(0,n.useCallback)(async e=>{if(e){let t=(await es.CustomModuleRegistry.getAllModules()).find(t=>t.id===e);t&&(eK(t.id),eX({name:t.name,description:t.description||""}),eY(!0))}else ee&&(eK(ee.id),eX({name:ee.name,description:ee.description||""}),eY(!0))},[ee]),tA=(0,n.useCallback)(async()=>{if(!eV||!eQ.name)return void v.toast.error(V("trade.custom-module-name-required"));let e=await es.CustomModuleRegistry.getModule(eV);if(e){if((await es.CustomModuleRegistry.getAllModules()).find(e=>e.name.toLowerCase()===eQ.name.toLowerCase()&&e.id!==eV))return void v.toast.error(V("trade.custom-module-name-exists"));eZ(!0);try{await es.CustomModuleRegistry.registerModule(eV,e.code,{name:eQ.name,description:eQ.description,author:e.metadata.author,runtimeMode:e.metadata.runtimeMode,created:e.metadata.created,updated:Date.now()}),v.toast.success(V("trade.module-renamed")),eY(!1),await tb(),ee?.id===eV&&(et({...ee,name:eQ.name,description:eQ.description}),z?.({id:eV,name:eQ.name}))}catch(e){v.toast.error(V("trade.module-rename-failed"))}finally{eZ(!1)}}},[eV,eQ,ee,tb,z,V]),tE=(0,n.useCallback)(e=>{let t=J?W?er:ea:eH.MODULE_TEMPLATES,n=t[e];if(n){let e=Object.values(t).some(e=>e.code===ec);eT&&!e?Q({title:V("trade.module-unsaved-changes"),content:V("trade.module-unsaved-changes-content"),onOk:()=>{eu(n.code),ep(n.code),J||(e9(n.code),ex(e=>e+1)),eS(!1),tf(),v.toast.success(V("trade.module-template-loaded-message",{name:n.name}))}}):(eu(n.code),ep(n.code),J||(e9(n.code),ex(e=>e+1)),eS(!1),tf(),v.toast.success(`Loaded ${n.name} template`))}},[eT,Q,V,tf,J,W,ec]),tM=(0,n.useCallback)(async()=>{tr(!0);try{let{compiled:e,error:t}=await (0,el.transpileHotkeyCode)(ec);if(t||!e){v.toast.error(`Compilation failed: ${t||"Unknown error"}`),tr(!1);return}ti(ec)}catch(e){console.error("Test setup error:",e),v.toast.error(`Test setup failed: ${e instanceof Error?e.message:"Unknown error"}`),tr(!1)}},[ec,ti]),tR=(0,n.useCallback)(()=>{if(J)if("true"===localStorage.getItem("skipHotkeyTestWarning"))tM();else{let e=!1;Q({title:V("trade.custom-hotkey-test-warning"),content:(0,t.jsxs)("div",{children:[(0,t.jsx)("div",{style:{marginBottom:"var(--spacing-base)"},children:V("trade.custom-hotkey-test-warning-message")}),(0,t.jsx)(P.Checkbox,{onChange:t=>{e=t.target.checked},children:V("trade.dont-show-again")})]}),onOk:()=>{e&&localStorage.setItem("skipHotkeyTestWarning","true"),tM()},okText:V("trade.test"),cancelText:V("trade.cancel")})}},[J,tM,Q,V]),tF=(0,n.useCallback)(async()=>{if(!J||!q)return void v.toast.error("Please provide a hotkey name");e1(!0);try{let{compiled:e,error:t}=await (0,el.transpileHotkeyCode)(ec);if(t||!e){v.toast.error(`Invalid code: ${t||"Compilation failed"}`),e1(!1);return}await G?.({code:ec,name:q,apiVersion:eF.MODULE_API_VERSION}),eS(!1)}catch(e){console.error("Hotkey save failed:",e),v.toast.error(`Failed to save hotkey: ${e instanceof Error?e.message:"Unknown error"}`)}finally{e1(!1)}},[J,q,ec,G]);(0,n.useEffect)(()=>{let e=e=>{(e.metaKey||e.ctrlKey)&&"s"===e.key&&(e.preventDefault(),J?tF():tC())};return K.window.addEventListener("keydown",e),()=>K.window.removeEventListener("keydown",e)},[tC,tF,J,K]);let t_=(0,n.useMemo)(()=>(0,t.jsx)(w.Modal,{title:(0,t.jsxs)("div",{className:e$.default.modalTitleContainer,children:[V("trade.module-save-title"),ee&&(0,t.jsx)(R.Tooltip,{title:V("trade.module-rename-tooltip"),children:(0,t.jsx)(k.Button,{type:"text",icon:(0,t.jsx)(d.EditOutlined,{}),size:"small",onClick:()=>{eI(!1),tP()},style:{marginLeft:"auto"}})})]}),open:eN,onOk:tk,onCancel:()=>eI(!1),confirmLoading:e0,zIndex:13e3,children:(0,t.jsxs)("div",{className:e$.default.modalForm,children:[(0,t.jsx)(A.Input,{ref:to,placeholder:V("trade.module-placeholder-name"),value:en.name,onChange:tm,onPressEnter:tk}),(0,t.jsx)(A.Input.TextArea,{placeholder:V("trade.module-placeholder-description"),value:en.description,onChange:tp,rows:3})]})}),[V,ee,eN,tk,e0,en.name,en.description,tm,tp,tP]),tN=(0,n.useMemo)(()=>(0,t.jsx)(w.Modal,{title:(0,t.jsxs)("div",{className:e$.default.modalTitleContainer,children:[eQ.name||V("trade.module-rename-title"),(0,t.jsx)(d.EditOutlined,{className:e$.default.renameIcon})]}),open:eW,onOk:tA,onCancel:()=>eY(!1),confirmLoading:eJ,children:(0,t.jsxs)("div",{className:e$.default.modalForm,children:[(0,t.jsx)(A.Input,{placeholder:V("trade.module-name-placeholder"),value:eQ.name,onChange:tc,onPressEnter:e=>{e.preventDefault(),e.stopPropagation(),tA()},ref:tn,autoFocus:!0}),(0,t.jsx)(A.Input.TextArea,{placeholder:V("trade.module-description-placeholder"),value:eQ.description,onChange:tu,rows:3})]})}),[eQ.name,eQ.description,V,eW,tA,eJ,tc,tu]),tI=ey?ek.LEGACY_MODULE_RUNTIME_MODE:ek.SANDBOX_MODULE_RUNTIME_MODE,tL=ey?eO.LOCAL_ONLY_MODULE_SYNC_POLICY:eO.SYNCED_MODULE_SYNC_POLICY,tD=!!ee?.id&&eM.has(ee.id),tB=ee?.approvedRpcVerbs!=null,tz=!!ee&&!ee.id.startsWith("temp-")&&(ee.runtimeMode===ek.LEGACY_MODULE_RUNTIME_MODE||ee.syncPolicy===eO.LOCAL_ONLY_MODULE_SYNC_POLICY||tB),tj=(0,n.useMemo)(()=>(0,t.jsx)("div",{className:e$.default.savedModulesContainer,children:(0,t.jsx)(O.List,{dataSource:eP,renderItem:e=>(0,t.jsx)(O.List.Item,{actions:[(0,t.jsx)(R.Tooltip,{title:V("trade.module-load"),children:(0,t.jsx)(k.Button,{icon:(0,t.jsx)(d.EditOutlined,{}),onClick:()=>tO(e.id),loading:e3===e.id})}),(0,t.jsx)(R.Tooltip,{title:V("trade.module-rename"),children:(0,t.jsx)(k.Button,{icon:(0,t.jsx)(u.FormOutlined,{}),onClick:()=>tP(e.id)})}),(0,t.jsx)(R.Tooltip,{title:V("trade.module-delete"),children:(0,t.jsx)(k.Button,{danger:!0,icon:(0,t.jsx)(s.DeleteOutlined,{}),onClick:()=>tx(e.id),loading:e4===e.id})})],children:(0,t.jsx)(O.List.Item.Meta,{title:e.name,description:(0,t.jsxs)("div",{className:e$.default.moduleMetaColumn,children:[(0,t.jsx)("span",{children:e.description}),(0,t.jsx)(ew,{runtimeMode:e.runtimeMode,syncPolicy:e.syncPolicy,pendingServerDelete:eM.has(e.id)}),(0,t.jsx)("span",{className:e$.default.moduleTimestamp,children:V("trade.module-updated-at",{timestamp:new Date(e.updated).toLocaleString()})})]})})})})}),[eP,eM,V,e3,e4,tO,tP,tx]);return(0,t.jsxs)("div",{className:e$.default.container,children:[(0,t.jsx)(_,{}),!J&&(0,t.jsx)(eU,{moduleId:ee?.id,savedCode:em}),!J&&ey&&(0,t.jsx)("div",{className:e$.default.runtimeWarning,children:V("trade.module-run-without-sandbox-warning")}),(0,t.jsx)("div",{className:e$.default.header,children:(0,t.jsxs)("div",{className:e$.default.headerActions,children:[J?(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)(k.Button,{icon:(0,t.jsx)(p.PlayCircleOutlined,{}),onClick:tR,loading:ta,children:V("trade.test")}),(0,t.jsx)(k.Button,{type:eT?"primary":"default",icon:(0,t.jsx)(y.SaveOutlined,{}),onClick:tF,loading:e0,children:V("trade.module-save-with-shortcut",{shortcut:(0,I.getSaveShortcut)()})})]}):(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)(k.Button,{type:te?"primary":"default",icon:(0,t.jsx)(p.PlayCircleOutlined,{}),onClick:tS,children:V("trade.module-refresh-preview")}),(0,t.jsx)(k.Button,{type:eT?"primary":"default",icon:(0,t.jsx)(y.SaveOutlined,{}),onClick:()=>{ee&&ee.name?tC():eI(!0)},children:V("trade.module-save-with-shortcut",{shortcut:(0,I.getSaveShortcut)()})}),(0,t.jsx)(ew,{runtimeMode:tI,syncPolicy:tL,pendingServerDelete:tD}),!U&&(0,t.jsxs)("div",{className:e$.default.runtimeToggle,children:[(0,t.jsx)("span",{children:V("trade.module-run-without-sandbox")}),(0,t.jsx)(E.Switch,{checked:ey,onChange:tT,size:"small"})]}),U&&(0,t.jsx)(k.Button,{icon:(0,t.jsx)(c.default,{}),onClick:()=>{Q({title:V("trade.module-reset-title","Reset to Template"),content:V("trade.module-reset-content","This will reset the override and restore the default template behavior."),onOk:async()=>{try{let e=$||"";if(ee?.id){let e=await es.CustomModuleRegistry.getModule(ee.id);e&&(await es.CustomModuleRegistry.registerModule(ee.id,"",{name:e.metadata.name,description:e.metadata.description,author:e.metadata.author,runtimeMode:e.metadata.runtimeMode,created:e.metadata.created,updated:Date.now()}),ep(""))}eu(e),e9(e),eS(!0),ex(e=>e+1),tt(!1),tf(),v.toast.success(V("trade.module-reset-success","Reset to template - override cleared"))}catch(e){console.error("Failed to reset module:",e),v.toast.error(V("trade.module-reset-failed"))}}})},children:V("trade.module-reset","Reset")}),!U&&tz&&(0,t.jsx)(k.Button,{icon:(0,t.jsx)(i.CopyOutlined,{}),onClick:()=>void tw(),loading:e2,children:V("trade.module-create-sandbox-copy")})]}),!J&&!U&&(0,t.jsx)(k.Button,{icon:(0,t.jsx)(c.default,{}),onClick:()=>{if(eT)Q({title:V("trade.module-unsaved-changes"),content:V("trade.module-discard-changes-prompt"),onOk:()=>{let e=eH.MODULE_TEMPLATES.basic;eu(e.code),ep(e.code),eS(!1),ex(e=>e+1),et(null),eb(!1),ev(!1),eo({name:"",description:""}),z?.(null),tf(),v.toast.success(V("trade.module-new-from-basic"))}});else{let e=eH.MODULE_TEMPLATES.basic;eu(e.code),ep(e.code),eS(!1),ex(e=>e+1),et(null),eb(!1),ev(!1),eo({name:"",description:""}),z?.(null),tf(),v.toast.success(V("trade.module-created-from-template"))}},children:V("trade.module-new")}),(0,t.jsx)(k.Button,{icon:(0,t.jsx)(r.default,{}),onClick:()=>ej(!ez),type:ez?"primary":"default",children:V("trade.module-console")}),!U&&(0,t.jsx)(M.Dropdown,{menu:{items:Object.entries(Z).map(([e,n])=>({key:e,label:(0,t.jsxs)("div",{children:[(0,t.jsx)("div",{className:e$.default.templateName,children:n.name}),(0,t.jsx)("div",{className:e$.default.templateDescription,children:n.description})]}),icon:(0,t.jsx)(o.AppstoreOutlined,{})})),onClick:({key:e})=>tE(e)},children:(0,t.jsxs)(k.Button,{icon:(0,t.jsx)(o.AppstoreOutlined,{}),children:[V("trade.load-template"),(0,t.jsx)(l.default,{className:e$.default.buttonCaret})]})})]})}),J?(0,t.jsx)(F.Tabs,{defaultActiveKey:"code",className:e$.default.tabs,items:[{key:"code",label:(0,t.jsxs)("span",{children:[(0,t.jsx)(a.CodeOutlined,{})," Code Editor"]}),children:(0,t.jsx)("div",{className:e$.default.editorCodeContainer,children:(0,t.jsxs)("div",{className:e$.default.editorFlexWrapper,children:[(0,t.jsx)("div",{className:e$.default.editorOverflowWrapper,children:(0,t.jsx)(eg,{value:ec,onChange:tv,language:"typescript"})}),ez&&(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("div",{className:e$.default.consoleResizeHandle,onMouseDown:tg}),(0,t.jsx)("div",{className:e$.default.consolePanel,style:{height:`${eq}px`,minHeight:`${eq}px`,maxHeight:`${eq}px`},children:(0,t.jsx)(eL,{logs:eD,onClear:tf,onClose:()=>ej(!1)})})]})]})})},{key:"reference",label:(0,t.jsxs)("span",{children:[(0,t.jsx)(c.default,{})," ",V("trade.module-api-reference")]}),children:(0,t.jsx)(ei.ApiReference,{})},{key:"global",label:(0,t.jsxs)("span",{children:[(0,t.jsx)(m.default,{})," ",V("trade.global-module")]}),children:(0,t.jsx)(eR,{})}]}):(0,t.jsx)(F.Tabs,{defaultActiveKey:"split",className:e$.default.tabs,items:[{key:"split",label:(0,t.jsxs)("span",{children:[(0,t.jsx)(a.CodeOutlined,{})," ",V("trade.module-editor-preview")]}),children:(0,t.jsxs)("div",{className:e$.default.editorLayout,children:[(0,t.jsx)("div",{className:e$.default.editorLeft,children:(0,t.jsx)("div",{className:e$.default.editorWrapper,children:(0,t.jsx)(eg,{value:ec,onChange:tv,language:"typescript"})})}),(0,t.jsxs)("div",{className:`${e$.default.previewWrapper} ${e$.default.previewContainer}`,children:[(0,t.jsx)("div",{className:e$.default.previewContent,children:(0,t.jsx)(el.CustomModule,{code:e8,width:800,height:600,style:{height:"100%",flex:1},onConsoleLog:th,apiVersion:eF.MODULE_API_VERSION},eC)}),ez&&(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("div",{className:e$.default.consoleResizeHandle,onMouseDown:tg}),(0,t.jsx)("div",{className:e$.default.consolePanel,style:{height:`${eq}px`,minHeight:`${eq}px`,maxHeight:`${eq}px`},children:(0,t.jsx)(eL,{logs:eD,onClear:tf,onClose:()=>ej(!1)})})]})]})]})},{key:"editor",label:(0,t.jsxs)("span",{children:[(0,t.jsx)(a.CodeOutlined,{})," ",V("trade.module-editor")]}),children:(0,t.jsx)("div",{className:e$.default.editorCodeContainer,children:(0,t.jsxs)("div",{className:e$.default.editorFlexWrapper,children:[(0,t.jsx)("div",{className:e$.default.editorOverflowWrapper,children:(0,t.jsx)(eg,{value:ec,onChange:tv,language:"typescript"})}),ez&&(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("div",{className:e$.default.consoleResizeHandle,onMouseDown:tg}),(0,t.jsx)("div",{className:e$.default.consolePanel,style:{height:`${eq}px`},children:(0,t.jsx)(eL,{logs:eD,onClear:tf,onClose:()=>ej(!1)})})]})]})})},...J?[]:[{key:"preview",label:(0,t.jsxs)("span",{children:[(0,t.jsx)(p.PlayCircleOutlined,{})," ",V("trade.module-preview")]}),children:(0,t.jsxs)("div",{className:e$.default.editorCodeContainer,children:[(0,t.jsx)("div",{className:e$.default.previewFullContent,children:(0,t.jsx)(el.CustomModule,{code:e8,width:800,height:600,style:{minHeight:"100%"},onConsoleLog:th},eC)}),ez&&(0,t.jsxs)(t.Fragment,{children:[(0,t.jsx)("div",{className:e$.default.consoleResizeHandle,onMouseDown:tg}),(0,t.jsx)("div",{className:e$.default.consolePanel,style:{height:`${eq}px`},children:(0,t.jsx)(eL,{logs:eD,onClear:tf,onClose:()=>ej(!1)})})]})]})}],...J||U?[]:[{key:"saved",label:(0,t.jsxs)("span",{children:[(0,t.jsx)(c.default,{})," ",V("trade.module-saved-modules")]}),children:tj}],{key:"css",label:(0,t.jsx)("span",{children:"CSS"}),children:(0,t.jsx)(eh,{})},{key:"reference",label:(0,t.jsxs)("span",{children:[(0,t.jsx)(c.default,{})," ",V("trade.module-api-reference")]}),children:(0,t.jsx)(ei.ApiReference,{})},{key:"global",label:(0,t.jsxs)("span",{children:[(0,t.jsx)(m.default,{})," ",V("trade.global-module")]}),children:(0,t.jsx)(eR,{})}],destroyInactiveTabPane:!0}),t_,tN,(0,t.jsx)(X,{})]})});e.s(["ModuleEditor",0,eq],166071)},326704,function(e){e.n(e.i(166071))},702127,e=>{e.v({badge:"ModuleRuntimeStatusBadge-module__Xm-z0a__badge"})}]);

//# debugId=c0aafc2a-35e5-0439-b2f7-ae0712fd8a63