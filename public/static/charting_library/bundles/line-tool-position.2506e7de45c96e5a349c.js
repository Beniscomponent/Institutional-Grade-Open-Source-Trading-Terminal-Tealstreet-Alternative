"use strict";
(self.webpackChunktradingview = self.webpackChunktradingview || []).push([
    [1314], {
        17721: (e, t, r) => {
            r.d(t, {
                LineToolTradingPriceAxisView: () => o
            });
            var i = r(47432);
            class o extends i.LineToolPriceAxisView {
                _formatPrice(e, t) {
                    return this._source.formatter().format(e)
                }
            }
        },
        69593: (e, t, r) => {
            var i = r(52974).LineToolTrading,
                o = r(41414).LineDataSource,
                s = r(17721).LineToolTradingPriceAxisView,
                n = r(32853),
                l = r(78176).DefaultProperty;
            const u = r(37103),
                a = r(40472).sourceChangeEvent;
            var h = r(67777).sortSourcesPreOrdered.LineToolPosition;

            function p(e) {
                return null == e ? e = "" : e += "", e
            }
            class d {
                constructor(e) {
                    this._line = e, this._data = {
                        bodyText: "position",
                        quantityText: "0"
                    }, this._closeEnabled = !0, this._direction = "buy", this._profitState = "neutral",
                    // SCHIZO_TERMINAL: Add bracket button support
                    this._brackets = null,
                    // SCHIZO_TERMINAL: Store position data for PnL calculation on bracket previews
                    this._positionData = null
                }
                setDirection(e) {
                    return this._direction = e, this._line.updateAllViewsAndRedraw(a(this._line.id())), this
                }
                setProfitState(e) {
                    return this._profitState = e, this._line.updateAllViewsAndRedraw(a(this._line.id())), this
                }
                getPrice() {
                    return this._line.points().length > 0 ? this._line.points()[0].price : this._line._timePoint.length > 0 ? this._line._timePoint[0].price : void 0
                }
                setPrice(e) {
                    if (this._line.points().length > 0) {
                        var t = this._line.points()[0];
                        t.price = e, this._line.setPoint(0, t), this._line.updateAllViewsAndRedraw(a(this._line.id()))
                    }
                    return this._line._timePoint.length > 0 && (this._line._timePoint[0].price = e), this
                }
                getText() {
                    return this._data.bodyText
                }
                setText(e) {
                    return this._data.bodyText = e || "", this._line.updateAllViewsAndRedraw(a(this._line.id())), this
                }
                setTooltip(e) {
                    return this._line.properties().tooltip.setValue(p(e)), this
                }
                getTooltip() {
                    return this._line.properties().tooltip.value()
                }
                setProtectTooltip(e) {
                    return this._line.properties().protectTooltip.setValue(p(e)), this
                }
                getProtectTooltip() {
                    return this._line.properties().protectTooltip.value()
                }
                setCloseTooltip(e) {
                    return this._line.properties().closeTooltip.setValue(p(e)), this
                }
                getCloseTooltip() {
                    return this._line.properties().closeTooltip.value()
                }
                setReverseTooltip(e) {
                    return this._line.properties().reverseTooltip.setValue(p(e)), this
                }
                getReverseTooltip() {
                    return this._line.properties().reverseTooltip.value()
                }
                getQuantity() {
                    return this._data.quantityText
                }
                setQuantity(e) {
                    return this._data.quantityText = e || "", this._line.updateAllViewsAndRedraw(a(this._line.id())), this
                }
                getExtendLeft() {
                    var e = this._line.properties().extendLeft.value();
                    return "inherit" === e ? this._line._model.properties().tradingProperties.extendLeft.value() : e
                }
                setExtendLeft(e) {
                    return this._line.properties().extendLeft.setValue(e), this
                }
                getLineLength() {
                    var e = this._line.properties().lineLength.value();
                    return "inherit" === e ? this._line._model.properties().tradingProperties.lineLength.value() : e
                }
                getLineLengthUnit() {
                    return this._line.properties().lineLengthUnit.value()
                }
                setLineLength(e, t = "percentage") {
                    const r = t && "pixel" === t ? e : Math.max(0, Math.min(e, 100));
                    return this._line.properties().lineLength.setValue(r), this._line.properties().lineLengthUnit.setValue(t), this
                }
                getLineColor() {
                    var e = this._line.properties();
                    return ("buy" === this._direction ? e.lineBuyColor : e.lineSellColor).value()
                }
                setLineColor(e) {
                    return "buy" === this._direction ? this.setLineBuyColor(e) : this.setLineSellColor(e), this
                }
                setLineBuyColor(e) {
                    return this._line.properties().lineBuyColor.setValue(e), this
                }
                setLineSellColor(e) {
                    return this._line.properties().lineSellColor.setValue(e), this
                }
                getLineStyle() {
                    var e = this._line.properties().lineStyle.value();
                    return "inherit" === e ? this._line._model.properties().tradingProperties.lineStyle.value() : e
                }
                setLineStyle(e) {
                    return this._line.properties().lineStyle.setValue(e), this
                }
                getLineWidth() {
                    var e = this._line.properties().lineWidth.value();
                    return "inherit" === e ? this._line._model.properties().tradingProperties.lineWidth.value() : e
                }
                setLineWidth(e) {
                    return this._line.properties().lineWidth.setValue(e), this
                }
                getBodyBorderColor() {
                    var e = this._line.properties();
                    return ("buy" === this._direction ? e.bodyBorderBuyColor : e.bodyBorderSellColor).value()
                }
                setBodyBorderColor(e) {
                    return "buy" === this._direction ? this.setBodyBorderBuyColor(e) : this.setBodyBorderSellColor(e), this
                }
                setBodyBorderBuyColor(e) {
                    return this._line.properties().bodyBorderBuyColor.setValue(e), this
                }
                setBodyBorderSellColor(e) {
                    return this._line.properties().bodyBorderSellColor.setValue(e), this
                }
                getBodyBackgroundColor() {
                    return n.getColorFromProperties(this._line.properties().bodyBackgroundColor, this._line.properties().bodyBackgroundTransparency)
                }
                setBodyBackgroundColor(e) {
                    return n.setColorToProperties(e, this._line.properties().bodyBackgroundColor, this._line.properties().bodyBackgroundTransparency), this
                }
                getBodyTextColor() {
                    var e = this._line.properties();
                    return ("positive" === this._profitState ? e.bodyTextPositiveColor : "negative" === this._profitState ? e.bodyTextNegativeColor : e.bodyTextNeutralColor).value()
                }
                setBodyTextColor(e) {
                    return "positive" === this._profitState ? this.setBodyTextPositiveColor(e) : "negative" === this._profitState ? this.setBodyTextNegativeColor(e) : this.setBodyTextNeutralColor(e), this
                }
                setBodyTextPositiveColor(e) {
                    return this._line.properties().bodyTextPositiveColor.setValue(e), this
                }
                setBodyTextNegativeColor(e) {
                    return this._line.properties().bodyTextNegativeColor.setValue(e), this
                }
                setBodyTextNeutralColor(e) {
                    return this._line.properties().bodyTextNeutralColor.setValue(e), this
                }
                getBodyFont() {
                    return n.getFontFromProperties(this._line.properties().bodyFontFamily, this._line.properties().bodyFontSize, this._line.properties().bodyFontBold, this._line.properties().bodyFontItalic)
                }
                setBodyFont(e) {
                    return n.setFontToProperties(e, this._line.properties().bodyFontFamily, this._line.properties().bodyFontSize, this._line.properties().bodyFontBold, this._line.properties().bodyFontItalic), this
                }
                getQuantityBorderColor() {
                    var e = this._line.properties();
                    return ("buy" === this._direction ? e.quantityBorderBuyColor : e.quantityBorderSellColor).value()
                }
                setQuantityBorderColor(e) {
                    return "buy" === this._direction ? this.setQuantityBorderBuyColor(e) : this.setQuantityBorderSellColor(e), this
                }
                setQuantityBorderBuyColor(e) {
                    return this._line.properties().quantityBorderBuyColor.setValue(e), this
                }
                setQuantityBorderSellColor(e) {
                    return this._line.properties().quantityBorderSellColor.setValue(e), this
                }
                getQuantityBackgroundColor() {
                    var e = this._line.properties();
                    return ("buy" === this._direction ? e.quantityBackgroundBuyColor : e.quantityBackgroundSellColor).value()
                }
                setQuantityBackgroundColor(e) {
                    return "buy" === this._direction ? this.setQuantityBackgroundBuyColor(e) : this.setQuantityBackgroundSellColor(e), this
                }
                setQuantityBackgroundBuyColor(e) {
                    return this._line.properties().quantityBackgroundBuyColor.setValue(e), this
                }
                setQuantityBackgroundSellColor(e) {
                    return this._line.properties().quantityBackgroundSellColor.setValue(e), this
                }
                getQuantityTextColor() {
                    return n.getColorFromProperties(this._line.properties().quantityTextColor, this._line.properties().quantityTextTransparency)
                }
                setQuantityTextColor(e) {
                    return n.setColorToProperties(e, this._line.properties().quantityTextColor, this._line.properties().quantityTextTransparency), this
                }
                getQuantityFont() {
                    return n.getFontFromProperties(this._line.properties().quantityFontFamily, this._line.properties().quantityFontSize, this._line.properties().quantityFontBold, this._line.properties().quantityFontItalic)
                }
                setQuantityFont(e) {
                    return n.setFontToProperties(e, this._line.properties().quantityFontFamily, this._line.properties().quantityFontSize, this._line.properties().quantityFontBold, this._line.properties().quantityFontItalic), this
                }
                getReverseButtonBorderColor() {
                    var e = this._line.properties();
                    return ("buy" === this._direction ? e.reverseButtonBorderBuyColor : e.reverseButtonBorderSellColor).value()
                }
                setReverseButtonBorderColor(e) {
                    return "buy" === this._direction ? this.setReverseButtonBorderBuyColor(e) : this.setReverseButtonBorderSellColor(e), this
                }
                setReverseButtonBorderBuyColor(e) {
                    return this._line.properties().reverseButtonBorderBuyColor.setValue(e), this
                }
                setReverseButtonBorderSellColor(e) {
                    return this._line.properties().reverseButtonBorderSellColor.setValue(e), this
                }
                getReverseButtonBackgroundColor() {
                    return n.getColorFromProperties(this._line.properties().reverseButtonBackgroundColor, this._line.properties().reverseButtonBackgroundTransparency)
                }
                setReverseButtonBackgroundColor(e) {
                    return n.setColorToProperties(e, this._line.properties().reverseButtonBackgroundColor, this._line.properties().reverseButtonBackgroundTransparency), this
                }
                getReverseButtonIconColor() {
                    var e = this._line.properties();
                    return ("buy" === this._direction ? e.reverseButtonIconBuyColor : e.reverseButtonIconSellColor).value()
                }
                setReverseButtonIconColor(e) {
                    return "buy" === this._direction ? this.setReverseButtonIconBuyColor(e) : this.setReverseButtonIconSellColor(e), this
                }
                setReverseButtonIconBuyColor(e) {
                    return this._line.properties().reverseButtonIconBuyColor.setValue(e), this
                }
                setReverseButtonIconSellColor(e) {
                    return this._line.properties().reverseButtonIconSellColor.setValue(e), this
                }
                getCloseButtonBorderColor() {
                    var e = this._line.properties();
                    return ("buy" === this._direction ? e.closeButtonBorderBuyColor : e.closeButtonBorderSellColor).value()
                }
                setCloseButtonBorderColor(e) {
                    return "buy" === this._direction ? this.setCloseButtonBorderBuyColor(e) : this.setCloseButtonBorderSellColor(e), this
                }
                setCloseButtonBorderBuyColor(e) {
                    return this._line.properties().closeButtonBorderBuyColor.setValue(e), this
                }
                setCloseButtonBorderSellColor(e) {
                    return this._line.properties().closeButtonBorderSellColor.setValue(e), this
                }
                getCloseButtonBackgroundColor() {
                    return n.getColorFromProperties(this._line.properties().closeButtonBackgroundColor, this._line.properties().closeButtonBackgroundTransparency)
                }
                setCloseButtonBackgroundColor(e) {
                    return n.setColorToProperties(e, this._line.properties().closeButtonBackgroundColor, this._line.properties().closeButtonBackgroundTransparency), this
                }
                getCloseButtonIconColor() {
                    var e = this._line.properties();
                    return ("buy" === this._direction ? e.closeButtonIconBuyColor : e.closeButtonIconSellColor).value()
                }
                setCloseButtonIconColor(e) {
                    return "buy" === this._direction ? this.setCloseButtonIconBuyColor(e) : this.setCloseButtonIconSellColor(e), this
                }
                setCloseButtonIconBuyColor(e) {
                    return this._line.properties().closeButtonIconBuyColor.setValue(e), this
                }
                setCloseButtonIconSellColor(e) {
                    return this._line.properties().closeButtonIconSellColor.setValue(e), this
                }
                block() {
                    this._blocked = !0, this._line.updateAllViewsAndRedraw(a(this._line.id()))
                }
                unblock() {
                    this._blocked = !1, this._line.updateAllViewsAndRedraw(a(this._line.id()))
                }
                isFunction(e) {
                    return "function" == typeof e
                }
                onReverse(e, t) {
                    return t ? this.isFunction(t) && (this._onReverseData = e, this._onReverseCallback = t) : this.isFunction(e) && (this._onReverseCallback = e), this
                }
                callOnReverse() {
                    this.isFunction(this._onReverseCallback) && this._onReverseCallback.call(this, this._onReverseData)
                }
                isOnReverseCallbackPresent() {
                    return this.isFunction(this._onReverseCallback)
                }
                onClose(e, t) {
                    return t ? this.isFunction(t) && (this._onCloseData = e, this._onCloseCallback = t) : this.isFunction(e) && (this._onCloseCallback = e), this
                }
                setCloseEnabled(e) {
                    return this._closeEnabled === e || (this._closeEnabled = e, this._onCloseCallback && this._line.updateAllViewsAndRedraw(a(this._line.id()))), this
                }
                isCloseEnabled() {
                    return this._closeEnabled
                }
                callOnClose() {
                    this.isFunction(this._onCloseCallback) && this._closeEnabled && this._onCloseCallback.call(this, this._onCloseData)
                }
                isOnCloseCallbackPresent() {
                    return this._closeEnabled && this.isFunction(this._onCloseCallback)
                }
                onModify(e, t) {
                    return t ? this.isFunction(t) && (this._onModifyData = e, this._onModifyCallback = t) : this.isFunction(e) && (this._onModifyCallback = e), this
                }
                callOnModify() {
                    this.isFunction(this._onModifyCallback) && this._onModifyCallback.call(this, this._onModifyData)
                }
                onContextMenu(e, t) {
                    return t ? this.isFunction(t) && (this._onContextMenuData = e, this._onContextMenuCallback = t) : this.isFunction(e) && (this._onContextMenuCallback = e), this
                }
                shouldShowContextMenu() {
                    return this.isFunction(this._onContextMenuCallback)
                }
                callOnContextMenu() {
                    if (this.isFunction(this._onContextMenuCallback)) return this._onContextMenuCallback.call(this, this._onContextMenuData)
                }
                remove() {
                    this._line._model.removeSource(this._line), delete this._line
                }
                // SCHIZO_TERMINAL: Set position data for PnL calculation
                setPositionData(e) {
                    return this._positionData = e, this
                }
                getPositionData() {
                    return this._positionData
                }
                // SCHIZO_TERMINAL: Set PnL calculator callback for bracket preview
                // Callback signature: (price: number, type: 'tp' | 'sl', partialPercent?: number) => { pnl?: number, percentDistance?: number, label?: string }
                setPnlCalculator(e) {
                    return this._pnlCalculator = e, this
                }
                getPnlCalculator() {
                    return this._pnlCalculator
                }
                // SCHIZO_TERMINAL: PnL text getter/setter for separate PnL box
                getPnl() {
                    return this._data.pnlText || ''
                }
                setPnl(e) {
                    return this._data.pnlText = e || '', this._line.updateAllViewsAndRedraw(a(this._line.id())), this
                }
                // SCHIZO_TERMINAL: Compact mode short text getters/setters for responsive mobile display
                getQuantityShort() {
                    return this._data.quantityShort || ''
                }
                setQuantityShort(e) {
                    return this._data.quantityShort = e || '', this
                }
                getPnlShort() {
                    return this._data.pnlShort || ''
                }
                setPnlShort(e) {
                    return this._data.pnlShort = e || '', this
                }
                // SCHIZO_TERMINAL: Bracket button methods for TP/SL
                setBrackets(e) {
                    return this._brackets = e, this._line.updateAllViewsAndRedraw(a(this._line.id())), this
                }
                getBrackets() {
                    return this._brackets
                }
                // SCHIZO_TERMINAL: Enable/disable partial TP/SL slider (horizontal drag)
                setPartialEnabled(e) {
                    return this._partialEnabled = e, this
                }
                getPartialEnabled() {
                    return this._partialEnabled !== false // Default to true if not set
                }
                //SCHIZO_TERMINAL: Support for custom partial percentages
                setPartialPercents(e) {
                    return this._partialPercents = e, this
                }
                getPartialPercents() {
                    return this._partialPercents
                }
                // SCHIZO_TERMINAL: Convert Y coordinate to price for drag operations
                coordinateToPrice(y) {
                    const priceScale = this._line.priceScale();
                    if (!priceScale) return null;
                    const ownerSource = this._line.ownerSource();
                    const firstValue = ownerSource ? ownerSource.firstValue() : null;
                    if (firstValue === null) return null;
                    return priceScale.coordinateToPrice(y, firstValue);
                }
                onTPClick(e, t) {
                    return t ? this.isFunction(t) && (this._onTPClickData = e, this._onTPClickCallback = t) : this.isFunction(e) && (this._onTPClickCallback = e), this
                }
                callOnTPClick() {
                    this.isFunction(this._onTPClickCallback) && this._onTPClickCallback.call(this, this._onTPClickData)
                }
                onTPMove(e, t) {
                    return t ? this.isFunction(t) && (this._onTPMoveData = e, this._onTPMoveCallback = t) : this.isFunction(e) && (this._onTPMoveCallback = e), this
                }
                // SCHIZO_TERMINAL: callOnTPMove now accepts price and partialPercent
                callOnTPMove(e, partialPercent) {
                    this.isFunction(this._onTPMoveCallback) && this._onTPMoveCallback.call(this, e, partialPercent, this._onTPMoveData)
                }
                onTPMoveEnd(e, t) {
                    return t ? this.isFunction(t) && (this._onTPMoveEndData = e, this._onTPMoveEndCallback = t) : this.isFunction(e) && (this._onTPMoveEndCallback = e), this
                }
                // SCHIZO_TERMINAL: callOnTPMoveEnd now accepts price and partialPercent
                callOnTPMoveEnd(e, partialPercent) {
                    this.isFunction(this._onTPMoveEndCallback) && this._onTPMoveEndCallback.call(this, e, partialPercent, this._onTPMoveEndData)
                }
                onSLClick(e, t) {
                    return t ? this.isFunction(t) && (this._onSLClickData = e, this._onSLClickCallback = t) : this.isFunction(e) && (this._onSLClickCallback = e), this
                }
                callOnSLClick() {
                    this.isFunction(this._onSLClickCallback) && this._onSLClickCallback.call(this, this._onSLClickData)
                }
                onSLMove(e, t) {
                    return t ? this.isFunction(t) && (this._onSLMoveData = e, this._onSLMoveCallback = t) : this.isFunction(e) && (this._onSLMoveCallback = e), this
                }
                // SCHIZO_TERMINAL: callOnSLMove now accepts price and partialPercent
                callOnSLMove(e, partialPercent) {
                    this.isFunction(this._onSLMoveCallback) && this._onSLMoveCallback.call(this, e, partialPercent, this._onSLMoveData)
                }
                onSLMoveEnd(e, t) {
                    return t ? this.isFunction(t) && (this._onSLMoveEndData = e, this._onSLMoveEndCallback = t) : this.isFunction(e) && (this._onSLMoveEndCallback = e), this
                }
                // SCHIZO_TERMINAL: callOnSLMoveEnd now accepts price and partialPercent
                callOnSLMoveEnd(e, partialPercent) {
                    this.isFunction(this._onSLMoveEndCallback) && this._onSLMoveEndCallback.call(this, e, partialPercent, this._onSLMoveEndData)
                }
                // SCHIZO_TERMINAL: End bracket button methods
            }
            class _ extends i {
                constructor(e, t) {
                    var i = t || _.createProperties(e.backgroundTheme().spawnOwnership());
                    super(e, i), this._adapter = new d(this), Promise.all([r.e(6290), r.e(986), r.e(6668), r.e(1583)]).then(r.t.bind(r, 48762, 19)).then((({
                        PositionPaneView: e
                    }) => {
                        this._setPaneViews([new e(this, this._model)])
                    }))
                }
                adapter() {
                    return this._adapter
                }
                zorder() {
                    return h
                }
                isSpeciallyZOrderedSource() {
                    return !0
                }
                setPoint(e, t) {
                    this._points[e] = t, this._normalizePoints()
                }
                addPoint(e, t) {
                    return this._points.push(e), this._lastPoint = null, this._normalizePoints(), this.createServerPoints(), !0
                }
                name() {
                    return "Position"
                }
                createPriceAxisView(e) {
                    return this._priceAxisView = new s(this, {
                        pointIndex: e,
                        backgroundPropertyGetter: () => this._adapter.getLineColor()
                    }), this._priceAxisView
                }
                paneViews() {
                    // SCHIZO_TERMINAL: Skip rendering ghost position lines with default "0" quantity from saved state
                    const qty = this._adapter && this._adapter._data && this._adapter._data.quantityText;
                    if (qty === '0') return null;
                    return TradingView.printing && !u.enabled("snapshot_trading_drawings") ? null : this._model.properties().tradingProperties.showPositions.value() ? o.prototype.paneViews.call(this) : null
                }
                priceAxisViews(e, t) {
                    // SCHIZO_TERMINAL: Skip rendering ghost position lines with default "0" quantity from saved state
                    const qty = this._adapter && this._adapter._data && this._adapter._data.quantityText;
                    if (qty === '0') return null;
                    return TradingView.printing && !u.enabled("snapshot_trading_drawings") ? null : this._model.properties().tradingProperties.showPositions.value() ? o.prototype.priceAxisViews.call(this, e, t) : null
                }
                hasContextMenu() {
                    return this._adapter.shouldShowContextMenu()
                }
                contextMenuItems() {
                    return this._adapter.callOnContextMenu()
                }
                formatter() {
                    return this._formatter
                }
                // SCHIZO_TERMINAL: Add moveItem to support TP/SL bracket dragging with partial percentage
                moveItem(e, t, i) {
                    // t is the activeItem we passed in hitTest: { type: 'tp'/'sl', adapter: ... }
                    if (this._dragCancelled) return; // Ignore if drag was cancelled by Escape
                    if (t && t.type && t.adapter) {
                        const priceScale = this.priceScale();
                        const ownerSource = this.ownerSource();
                        const firstValue = ownerSource ? ownerSource.firstValue() : null;
                        if (priceScale && firstValue !== null) {
                            const price = priceScale.coordinateToPrice(e.y, firstValue);
                            // SCHIZO_TERMINAL: Track starting X position for partial percentage calculation
                            if (!this._dragStartX) {
                                this._dragStartX = e.x;
                                this._chartWidth = this._model.timeScale().width();
                                this._addEscapeListener();
                            }
                            // Store dragStartX and current X on adapter for rendering
                            t.adapter._dragStartX = this._dragStartX;
                            t.adapter._dragCurrentX = e.x;
                            // Calculate partial percentage based on horizontal drag (only if partial is enabled)
                            const partialEnabled = t.adapter._partialEnabled !== false;
                            //SCHIZO_TERMINAL: Calculate partial percentage based on custom partial percentages
                            const partialPercent = partialEnabled ? this._calculateMagnetPercentage(this._chartWidth, this._dragStartX, e.x, t.adapter._partialPercents) : 100;
                            // Store for finishMoveItem
                            this._lastMoveItemData = { type: t.type, adapter: t.adapter, price: price, partialPercent: partialPercent };
                            // Update brackets visually during drag
                            const currentBrackets = t.adapter._brackets || {};
                            if (t.type === 'tp') {
                                t.adapter.setBrackets({ ...currentBrackets, takeProfit: price, takeProfitPartialPercent: partialPercent });
                                t.adapter._onTPMoveCallback && t.adapter._onTPMoveCallback(price, partialPercent);
                            } else if (t.type === 'sl') {
                                t.adapter.setBrackets({ ...currentBrackets, stopLoss: price, stopLossPartialPercent: partialPercent });
                                t.adapter._onSLMoveCallback && t.adapter._onSLMoveCallback(price, partialPercent);
                            }
                        }
                    }
                }
                // SCHIZO_TERMINAL: Calculate magnet percentage for partial TP/SL
                // 100% at startingPoint (straight up/down), decreasing as you move left OR right
                // Evenly spaced zones: 0, 55, 110, 165, 220 (55px each)
                
                //SCHIZO_TERMINAL: Calculate partial percentage based on custom partial percentages
                _calculateMagnetPercentage(width, startingPoint, currentX, template = [100, 75, 50, 25, 10]) {
                    const percents = Array.isArray(template) && template.length === 5 ? template.map((value) => Math.min(100, Math.max(1, Math.round(Number(value))))).filter((value) => Number.isFinite(value)).sort((a, b) => b - a) : [100, 75, 50, 25, 10];
                    if (percents.length !== 5) return this._calculateMagnetPercentage(width, startingPoint, currentX);
                    const deltaX = Math.abs(currentX - startingPoint);
                    const index = Math.min(percents.length - 1, Math.max(0, Math.floor((deltaX + 27) / 55)));
                    return percents[index];
                }
                // SCHIZO_TERMINAL: Called when drag ends
                finishMoveItem(t) {
                    this._removeEscapeListener();
                    if (this._dragCancelled) {
                        this._dragCancelled = false; // Reset for next drag
                        return;
                    }
                    if (this._lastMoveItemData) {
                        const { type, adapter, price, partialPercent } = this._lastMoveItemData;
                        adapter._dragStartX = null;
                        adapter._dragCurrentX = null;
                        const currentBrackets = adapter._brackets || {};
                        if (type === 'tp') {
                            // Clear TP preview but keep buttons visible (use {} not null)
                            adapter.setBrackets(currentBrackets.stopLoss !== undefined ? { stopLoss: currentBrackets.stopLoss } : {});
                            adapter._onTPMoveEndCallback && adapter._onTPMoveEndCallback(price, partialPercent);
                        } else if (type === 'sl') {
                            // Clear SL preview but keep buttons visible (use {} not null)
                            adapter.setBrackets(currentBrackets.takeProfit !== undefined ? { takeProfit: currentBrackets.takeProfit } : {});
                            adapter._onSLMoveEndCallback && adapter._onSLMoveEndCallback(price, partialPercent);
                        }
                        this._lastMoveItemData = null;
                    }
                    this._dragStartX = null;
                    this._chartWidth = null;
                }
                // SCHIZO_TERMINAL: Cancel drag on Escape key
                _cancelBracketDrag() {
                    if (this._lastMoveItemData) {
                        const { adapter } = this._lastMoveItemData;
                        adapter._dragStartX = null;
                        adapter._dragCurrentX = null;
                        // Reset brackets to original state (remove the preview) but keep buttons visible
                        const currentBrackets = adapter._brackets || {};
                        // Clear the TP/SL preview by removing the dragged value
                        if (this._lastMoveItemData.type === 'tp') {
                            adapter.setBrackets(currentBrackets.stopLoss !== undefined ? { stopLoss: currentBrackets.stopLoss } : {});
                        } else if (this._lastMoveItemData.type === 'sl') {
                            adapter.setBrackets(currentBrackets.takeProfit !== undefined ? { takeProfit: currentBrackets.takeProfit } : {});
                        }
                        this._lastMoveItemData = null;
                    }
                    this._dragStartX = null;
                    this._chartWidth = null;
                    this._dragCancelled = true; // Flag to ignore subsequent moveItem calls
                    this._removeEscapeListener();
                }
                // SCHIZO_TERMINAL: Add Escape key listener for cancelling TP/SL drag
                _addEscapeListener() {
                    if (!this._escapeHandler) {
                        this._escapeHandler = (e) => {
                            if (e.key === 'Escape') {
                                this._cancelBracketDrag();
                            }
                        };
                        document.addEventListener('keydown', this._escapeHandler);
                    }
                }
                // SCHIZO_TERMINAL: Remove Escape key listener
                _removeEscapeListener() {
                    if (this._escapeHandler) {
                        document.removeEventListener('keydown', this._escapeHandler);
                        this._escapeHandler = null;
                    }
                }
                static createProperties(e, t) {
                    var r = new l({
                        defaultName: "linetoolposition",
                        state: t,
                        useUserPreferences: !1,
                        theme: e
                    });
                    return this._configureProperties(r), r
                }
            }
            t.LineToolPosition = _
        }
    }
]);