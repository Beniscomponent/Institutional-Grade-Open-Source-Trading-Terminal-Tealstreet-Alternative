'use strict';
(self.webpackChunktradingview = self.webpackChunktradingview || []).push([
  [2232],
  {
    17721: (t, e, i) => {
      i.d(e, { LineToolTradingPriceAxisView: () => r });
      var o = i(47432);
      class r extends o.LineToolPriceAxisView {
        _formatPrice(t, e) {
          return this._source.formatter().format(t);
        }
      }
    },
    28837: (t, e, i) => {
      var o = i(52974).LineToolTrading,
        r = i(17721).LineToolTradingPriceAxisView,
        n = i(32853),
        l = i(41414).LineDataSource,
        s = i(78176).DefaultProperty;
      const a = i(37103),
        u = i(40472).sourceChangeEvent;
      var c = i(67777).sortSourcesPreOrdered.LineToolOrder;
      function h(t) {
        return (null == t ? (t = '') : (t += ''), t);
      }
      class d {
        constructor(t) {
          ((this._line = t),
            (this._data = { bodyText: 'order', quantityText: '0' }),
            (this._editable = !0),
            (this._cancellable = !0),
            (this._mode = ''),
            (this._direction = 'buy'),
            (this._active = !0));
        }
        setMode(t) {
          return ((this._mode = t), this._line.updateAllViewsAndRedraw(u(this._line.id())), this);
        }
        setDirection(t) {
          return ((this._direction = t), this._line.updateAllViewsAndRedraw(u(this._line.id())), this);
        }
        setActive(t) {
          return ((this._active = t), this._line.updateAllViewsAndRedraw(u(this._line.id())), this);
        }
        setEditable(t) {
          return ((this._editable = t), this._line.updateAllViewsAndRedraw(u(this._line.id())), this);
        }
        getEditable() {
          return this._editable;
        }
        setCancellable(t) {
          return ((this._cancellable = t), this._line.updateAllViewsAndRedraw(u(this._line.id())), this);
        }
        getCancellable() {
          return this._cancellable;
        }
        hasMoveCallback() {
          return this.isFunction(this._onMoveCallback);
        }
        hasModifyCallback() {
          return this.isFunction(this._onModifyCallback);
        }
        getPrice() {
          return this._line.points().length > 0
            ? this._line.points()[0].price
            : this._line._timePoint.length > 0
              ? this._line._timePoint[0].price
              : void 0;
        }
        setPrice(t) {
          if (this._line.points().length > 0) {
            var e = this._line.points()[0];
            ((e.price = t), this._line.setPoint(0, e), this._line.updateAllViewsAndRedraw(u(this._line.id())));
          }
          return (this._line._timePoint.length > 0 && (this._line._timePoint[0].price = t), this);
        }
        getText() {
          return this._data.bodyText;
        }
        setText(t) {
          return ((this._data.bodyText = t || ''), this._line.updateAllViewsAndRedraw(u(this._line.id())), this);
        }
        setTooltip(t) {
          return (this._line.properties().tooltip.setValue(h(t)), this);
        }
        getTooltip() {
          return this._line.properties().tooltip.value();
        }
        setModifyTooltip(t) {
          return (this._line.properties().modifyTooltip.setValue(h(t)), this);
        }
        getModifyTooltip() {
          return this._line.properties().modifyTooltip.value();
        }
        setCancelTooltip(t) {
          return (this._line.properties().cancelTooltip.setValue(h(t)), this);
        }
        getCancelTooltip() {
          return this._line.properties().cancelTooltip.value();
        }
        getQuantity() {
          return this._data.quantityText;
        }
        setQuantity(t) {
          return ((this._data.quantityText = t || ''), this._line.updateAllViewsAndRedraw(u(this._line.id())), this);
        }
        // SCHIZO_TERMINAL: Compact mode short text getters/setters for responsive mobile display
        getTextShort() {
          return this._data.bodyTextShort || '';
        }
        setTextShort(t) {
          return ((this._data.bodyTextShort = t || ''), this);
        }
        getQuantityShort() {
          return this._data.quantityShort || '';
        }
        setQuantityShort(t) {
          return ((this._data.quantityShort = t || ''), this);
        }
        getExtendLeft() {
          var t = this._line.properties().extendLeft.value();
          return 'inherit' === t ? this._line._model.properties().tradingProperties.extendLeft.value() : t;
        }
        setExtendLeft(t) {
          return (this._line.properties().extendLeft.setValue(t), this);
        }
        getLineLength() {
          var t = this._line.properties().lineLength.value();
          return 'inherit' === t ? this._line._model.properties().tradingProperties.lineLength.value() : t;
        }
        setLineLength(t, e = 'percentage') {
          const i = e && 'pixel' === e ? t : Math.max(0, Math.min(t, 100));
          return (
            this._line.properties().lineLength.setValue(i),
            this._line.properties().lineLengthUnit.setValue(e),
            this
          );
        }
        getLineLengthUnit() {
          return this._line.properties().lineLengthUnit.value();
        }
        getLineColor() {
          var t = this._line.properties();
          return 'buy' === this._direction
            ? this._active
              ? t.lineActiveBuyColor.value()
              : t.lineInactiveBuyColor.value()
            : this._active
              ? t.lineActiveSellColor.value()
              : t.lineInactiveSellColor.value();
        }
        setLineColor(t) {
          return (
            'buy' === this._direction
              ? this._active
                ? this.setLineActiveBuyColor(t)
                : this.setLineInactiveBuyColor(t)
              : this._active
                ? this.setLineActiveSellColor(t)
                : this.setLineInactiveSellColor(t),
            this
          );
        }
        setLineActiveBuyColor(t) {
          return (this._line.properties().lineActiveBuyColor.setValue(t), this);
        }
        setLineInactiveBuyColor(t) {
          return (this._line.properties().lineInactiveBuyColor.setValue(t), this);
        }
        setLineActiveSellColor(t) {
          return (this._line.properties().lineActiveSellColor.setValue(t), this);
        }
        setLineInactiveSellColor(t) {
          return (this._line.properties().lineInactiveSellColor.setValue(t), this);
        }
        getLineStyle() {
          var t = this._line.properties().lineStyle.value();
          return 'inherit' === t ? this._line._model.properties().tradingProperties.lineStyle.value() : t;
        }
        setLineStyle(t) {
          return (this._line.properties().lineStyle.setValue(t), this);
        }
        getLineWidth() {
          var t = this._line.properties().lineWidth.value();
          return 'inherit' === t ? this._line._model.properties().tradingProperties.lineWidth.value() : t;
        }
        setLineWidth(t) {
          return (this._line.properties().lineWidth.setValue(t), this);
        }
        getBodyBorderColor() {
          var t = this._line.properties();
          return 'buy' === this._direction
            ? this._active
              ? t.bodyBorderActiveBuyColor.value()
              : t.bodyBorderInactiveBuyColor.value()
            : this._active
              ? t.bodyBorderActiveSellColor.value()
              : t.bodyBorderInactiveSellColor.value();
        }
        setBodyBorderColor(t) {
          return (
            'buy' === this._direction
              ? this._active
                ? this.setBodyBorderActiveBuyColor(t)
                : this.setBodyBorderInactiveBuyColor(t)
              : this._active
                ? this.setBodyBorderActiveSellColor(t)
                : this.setBodyBorderInactiveSellColor(t),
            this
          );
        }
        setBodyBorderActiveBuyColor(t) {
          return (this._line.properties().bodyBorderActiveBuyColor.setValue(t), this);
        }
        setBodyBorderInactiveBuyColor(t) {
          return (this._line.properties().bodyBorderInactiveBuyColor.setValue(t), this);
        }
        setBodyBorderActiveSellColor(t) {
          return (this._line.properties().bodyBorderActiveSellColor.setValue(t), this);
        }
        setBodyBorderInactiveSellColor(t) {
          return (this._line.properties().bodyBorderInactiveSellColor.setValue(t), this);
        }
        getBodyBackgroundColor() {
          return n.getColorFromProperties(
            this._line.properties().bodyBackgroundColor,
            this._line.properties().bodyBackgroundTransparency,
          );
        }
        setBodyBackgroundColor(t) {
          return (
            n.setColorToProperties(
              t,
              this._line.properties().bodyBackgroundColor,
              this._line.properties().bodyBackgroundTransparency,
            ),
            this
          );
        }
        getBodyTextColor() {
          var t = this._line.properties();
          return 'limit' === this._mode
            ? this._active
              ? t.bodyTextActiveLimitColor.value()
              : t.bodyTextInactiveLimitColor.value()
            : 'stop' === this._mode
              ? this._active
                ? t.bodyTextActiveStopColor.value()
                : t.bodyTextInactiveStopColor.value()
              : 'buy' === this._direction
                ? this._active
                  ? t.bodyTextActiveBuyColor.value()
                  : t.bodyTextInactiveBuyColor.value()
                : this._active
                  ? t.bodyTextActiveSellColor.value()
                  : t.bodyTextInactiveSellColor.value();
        }
        setBodyTextColor(t) {
          return (
            'limit' === this._mode
              ? this._active
                ? this.setBodyTextActiveLimitColor(t)
                : this.setBodyTextInactiveLimitColor(t)
              : 'stop' === this._mode
                ? this._active
                  ? this.setBodyTextActiveStopColor(t)
                  : this.setBodyTextInactiveStopColor(t)
                : 'buy' === this._direction
                  ? this._active
                    ? this.setBodyTextActiveBuyColor(t)
                    : this.setBodyTextInactiveBuyColor(t)
                  : this._active
                    ? this.setBodyTextActiveSellColor(t)
                    : this.setBodyTextInactiveSellColor(t),
            this
          );
        }
        setBodyTextInactiveLimitColor(t) {
          return (this._line.properties().bodyTextInactiveLimitColor.setValue(t), this);
        }
        setBodyTextActiveLimitColor(t) {
          return (this._line.properties().bodyTextActiveLimitColor.setValue(t), this);
        }
        setBodyTextInactiveStopColor(t) {
          return (this._line.properties().bodyTextInactiveStopColor.setValue(t), this);
        }
        setBodyTextActiveStopColor(t) {
          return (this._line.properties().bodyTextActiveStopColor.setValue(t), this);
        }
        setBodyTextInactiveBuyColor(t) {
          return (this._line.properties().bodyTextInactiveBuyColor.setValue(t), this);
        }
        setBodyTextActiveBuyColor(t) {
          return (this._line.properties().bodyTextActiveBuyColor.setValue(t), this);
        }
        setBodyTextInactiveSellColor(t) {
          return (this._line.properties().bodyTextInactiveSellColor.setValue(t), this);
        }
        setBodyTextActiveSellColor(t) {
          return (this._line.properties().bodyTextActiveSellColor.setValue(t), this);
        }
        getBodyFont() {
          return n.getFontFromProperties(
            this._line.properties().bodyFontFamily,
            this._line.properties().bodyFontSize,
            this._line.properties().bodyFontBold,
            this._line.properties().bodyFontItalic,
          );
        }
        setBodyFont(t) {
          return (
            n.setFontToProperties(
              t,
              this._line.properties().bodyFontFamily,
              this._line.properties().bodyFontSize,
              this._line.properties().bodyFontBold,
              this._line.properties().bodyFontItalic,
            ),
            this
          );
        }
        getQuantityBorderColor() {
          var t = this._line.properties();
          return 'buy' === this._direction
            ? this._active
              ? t.quantityBorderActiveBuyColor.value()
              : t.quantityBorderInactiveBuyColor.value()
            : this._active
              ? t.quantityBorderActiveSellColor.value()
              : t.quantityBorderInactiveSellColor.value();
        }
        setQuantityBorderColor(t) {
          return (
            'buy' === this._direction
              ? this._active
                ? this.setQuantityBorderActiveBuyColor(t)
                : this.setQuantityBorderInactiveBuyColor(t)
              : this._active
                ? this.setQuantityBorderActiveSellColor(t)
                : this.setQuantityBorderInactiveSellColor(t),
            this
          );
        }
        setQuantityBorderActiveBuyColor(t) {
          return (this._line.properties().quantityBorderActiveBuyColor.setValue(t), this);
        }
        setQuantityBorderInactiveBuyColor(t) {
          return (this._line.properties().quantityBorderInactiveBuyColor.setValue(t), this);
        }
        setQuantityBorderActiveSellColor(t) {
          return (this._line.properties().quantityBorderActiveSellColor.setValue(t), this);
        }
        setQuantityBorderInactiveSellColor(t) {
          return (this._line.properties().quantityBorderInactiveSellColor.setValue(t), this);
        }
        getQuantityBackgroundColor() {
          var t = this._line.properties();
          return 'buy' === this._direction
            ? this._active
              ? t.quantityBackgroundActiveBuyColor.value()
              : t.quantityBackgroundInactiveBuyColor.value()
            : this._active
              ? t.quantityBackgroundActiveSellColor.value()
              : t.quantityBackgroundInactiveSellColor.value();
        }
        setQuantityBackgroundColor(t) {
          return (
            'buy' === this._direction
              ? this._active
                ? this.setQuantityBackgroundActiveBuyColor(t)
                : this.setQuantityBackgroundInactiveBuyColor(t)
              : this._active
                ? this.setQuantityBackgroundActiveSellColor(t)
                : this.setQuantityBackgroundInactiveSellColor(t),
            this
          );
        }
        setQuantityBackgroundActiveBuyColor(t) {
          return (this._line.properties().quantityBackgroundActiveBuyColor.setValue(t), this);
        }
        setQuantityBackgroundInactiveBuyColor(t) {
          return (this._line.properties().quantityBackgroundInactiveBuyColor.setValue(t), this);
        }
        setQuantityBackgroundActiveSellColor(t) {
          return (this._line.properties().quantityBackgroundActiveSellColor.setValue(t), this);
        }
        setQuantityBackgroundInactiveSellColor(t) {
          return (this._line.properties().quantityBackgroundInactiveSellColor.setValue(t), this);
        }
        getQuantityTextColor() {
          return n.getColorFromProperties(
            this._line.properties().quantityTextColor,
            this._line.properties().quantityTextTransparency,
          );
        }
        setQuantityTextColor(t) {
          return (
            n.setColorToProperties(
              t,
              this._line.properties().quantityTextColor,
              this._line.properties().quantityTextTransparency,
            ),
            this
          );
        }
        getQuantityFont() {
          return n.getFontFromProperties(
            this._line.properties().quantityFontFamily,
            this._line.properties().quantityFontSize,
            this._line.properties().quantityFontBold,
            this._line.properties().quantityFontItalic,
          );
        }
        setQuantityFont(t) {
          return (
            n.setFontToProperties(
              t,
              this._line.properties().quantityFontFamily,
              this._line.properties().quantityFontSize,
              this._line.properties().quantityFontBold,
              this._line.properties().quantityFontItalic,
            ),
            this
          );
        }
        getCancelButtonBorderColor() {
          var t = this._line.properties();
          return 'buy' === this._direction
            ? this._active
              ? t.cancelButtonBorderActiveBuyColor.value()
              : t.cancelButtonBorderInactiveBuyColor.value()
            : this._active
              ? t.cancelButtonBorderActiveSellColor.value()
              : t.cancelButtonBorderInactiveSellColor.value();
        }
        setCancelButtonBorderColor(t) {
          return (
            'buy' === this._direction
              ? this._active
                ? this.setCancelButtonBorderActiveBuyColor(t)
                : this.setCancelButtonBorderInactiveBuyColor(t)
              : this._active
                ? this.setCancelButtonBorderActiveSellColor(t)
                : this.setCancelButtonBorderInactiveSellColor(t),
            this
          );
        }
        setCancelButtonBorderActiveBuyColor(t) {
          return (this._line.properties().cancelButtonBorderActiveBuyColor.setValue(t), this);
        }
        setCancelButtonBorderInactiveBuyColor(t) {
          return (this._line.properties().cancelButtonBorderInactiveBuyColor.setValue(t), this);
        }
        setCancelButtonBorderActiveSellColor(t) {
          return (this._line.properties().cancelButtonBorderActiveSellColor.setValue(t), this);
        }
        setCancelButtonBorderInactiveSellColor(t) {
          return (this._line.properties().cancelButtonBorderInactiveSellColor.setValue(t), this);
        }
        getCancelButtonBackgroundColor() {
          return n.getColorFromProperties(
            this._line.properties().cancelButtonBackgroundColor,
            this._line.properties().cancelButtonBackgroundTransparency,
          );
        }
        setCancelButtonBackgroundColor(t) {
          return (
            n.setColorToProperties(
              t,
              this._line.properties().cancelButtonBackgroundColor,
              this._line.properties().cancelButtonBackgroundTransparency,
            ),
            this
          );
        }
        getCancelButtonIconColor() {
          var t = this._line.properties();
          return 'buy' === this._direction
            ? this._active
              ? t.cancelButtonIconActiveBuyColor.value()
              : t.cancelButtonIconInactiveBuyColor.value()
            : this._active
              ? t.cancelButtonIconActiveSellColor.value()
              : t.cancelButtonIconInactiveSellColor.value();
        }
        setCancelButtonIconColor(t) {
          return (
            'buy' === this._direction
              ? this._active
                ? this.setCancelButtonIconActiveBuyColor(t)
                : this.setCancelButtonIconInactiveBuyColor(t)
              : this._active
                ? this.setCancelButtonIconActiveSellColor(t)
                : this.setCancelButtonIconInactiveSellColor(t),
            this
          );
        }
        setCancelButtonIconActiveBuyColor(t) {
          return (this._line.properties().cancelButtonIconActiveBuyColor.setValue(t), this);
        }
        setCancelButtonIconInactiveBuyColor(t) {
          return (this._line.properties().cancelButtonIconInactiveBuyColor.setValue(t), this);
        }
        setCancelButtonIconActiveSellColor(t) {
          return (this._line.properties().cancelButtonIconActiveSellColor.setValue(t), this);
        }
        setCancelButtonIconInactiveSellColor(t) {
          return (this._line.properties().cancelButtonIconInactiveSellColor.setValue(t), this);
        }
        /* SCHIZO_TERMINAL */ setCancelAsSubmit(t) {
          return ((this._cancelAsSubmit = t), this);
        }
        /* SCHIZO_TERMINAL: Bracket support for TP/SL on orders */
        setBrackets(t) {
          return ((this._brackets = t), this._line.updateAllViewsAndRedraw(u(this._line.id())), this);
        }
        getBrackets() {
          return this._brackets;
        }
        /* SCHIZO_TERMINAL: Set order data for PnL calculation in bracket preview */
        setOrderData(e) {
          return ((this._orderData = e), this);
        }
        getOrderData() {
          return this._orderData;
        }
        /* SCHIZO_TERMINAL: Set PnL calculator callback for bracket preview
         * Callback signature: (price: number, type: 'tp' | 'sl') => { pnl?: number, percentDistance?: number, label?: string }
         */
        setPnlCalculator(e) {
          return ((this._pnlCalculator = e), this);
        }
        getPnlCalculator() {
          return this._pnlCalculator;
        }
        /* SCHIZO_TERMINAL: Enable/disable partial TP/SL slider (horizontal drag) */
        setPartialEnabled(e) {
          return ((this._partialEnabled = e), this);
        }
        getPartialEnabled() {
          return this._partialEnabled !== false; // Default to true if not set
        }
        //SCHIZO_TERMINAL: Support for custom partial percentages
        setPartialPercents(e) {
          return ((this._partialPercents = e), this);
        }
        //SCHIZO_TERMINAL: Get custom partial percentages
        getPartialPercents() {
          return this._partialPercents;
        }
        coordinateToPrice(y) {
          const priceScale = this._line.priceScale();
          if (!priceScale) return null;
          const ownerSource = this._line.ownerSource();
          const firstValue = ownerSource ? ownerSource.firstValue() : null;
          if (firstValue === null) return null;
          return priceScale.coordinateToPrice(y, firstValue);
        }
        onTPClick(t, e) {
          return (
            e
              ? this.isFunction(e) && ((this._onTPClickData = t), (this._onTPClickCallback = e))
              : this.isFunction(t) && (this._onTPClickCallback = t),
            this
          );
        }
        callOnTPClick() {
          this.isFunction(this._onTPClickCallback) && this._onTPClickCallback.call(this, this._onTPClickData);
        }
        onTPMove(t, e) {
          return (
            e
              ? this.isFunction(e) && ((this._onTPMoveData = t), (this._onTPMoveCallback = e))
              : this.isFunction(t) && (this._onTPMoveCallback = t),
            this
          );
        }
        callOnTPMove(price) {
          this.isFunction(this._onTPMoveCallback) && this._onTPMoveCallback.call(this, price);
        }
        onTPMoveEnd(t, e) {
          return (
            e
              ? this.isFunction(e) && ((this._onTPMoveEndData = t), (this._onTPMoveEndCallback = e))
              : this.isFunction(t) && (this._onTPMoveEndCallback = t),
            this
          );
        }
        callOnTPMoveEnd(price) {
          this.isFunction(this._onTPMoveEndCallback) && this._onTPMoveEndCallback.call(this, price);
        }
        onSLClick(t, e) {
          return (
            e
              ? this.isFunction(e) && ((this._onSLClickData = t), (this._onSLClickCallback = e))
              : this.isFunction(t) && (this._onSLClickCallback = t),
            this
          );
        }
        callOnSLClick() {
          this.isFunction(this._onSLClickCallback) && this._onSLClickCallback.call(this, this._onSLClickData);
        }
        onSLMove(t, e) {
          return (
            e
              ? this.isFunction(e) && ((this._onSLMoveData = t), (this._onSLMoveCallback = e))
              : this.isFunction(t) && (this._onSLMoveCallback = t),
            this
          );
        }
        callOnSLMove(price) {
          this.isFunction(this._onSLMoveCallback) && this._onSLMoveCallback.call(this, price);
        }
        onSLMoveEnd(t, e) {
          return (
            e
              ? this.isFunction(e) && ((this._onSLMoveEndData = t), (this._onSLMoveEndCallback = e))
              : this.isFunction(t) && (this._onSLMoveEndCallback = t),
            this
          );
        }
        callOnSLMoveEnd(price) {
          this.isFunction(this._onSLMoveEndCallback) && this._onSLMoveEndCallback.call(this, price);
        }
        /* SCHIZO_TERMINAL: End bracket support */
        block() {
          ((this._blocked = !0), this._line.updateAllViewsAndRedraw(u(this._line.id())));
        }
        unblock() {
          ((this._blocked = !1), this._line.updateAllViewsAndRedraw(u(this._line.id())));
        }
        getBlocked() {
          return this._blocked;
        }
        isFunction(t) {
          return 'function' == typeof t;
        }
        onCancel(t, e) {
          return (
            e
              ? this.isFunction(e) && ((this._onCancelData = t), (this._onCancelCallback = e))
              : this.isFunction(t) && (this._onCancelCallback = t),
            this
          );
        }
        callOnCancel() {
          this.isFunction(this._onCancelCallback) && this._onCancelCallback.call(this, this._onCancelData);
        }
        isOnCancelCallbackPresent() {
          return this.isFunction(this._onCancelCallback);
        }
        onModify(t, e) {
          return (
            e
              ? this.isFunction(e) && ((this._onModifyData = t), (this._onModifyCallback = e))
              : this.isFunction(t) && (this._onModifyCallback = t),
            this
          );
        }
        callOnModify() {
          this.isFunction(this._onModifyCallback) && this._onModifyCallback.call(this, this._onModifyData);
        }
        onMove(t, e) {
          return (
            e
              ? this.isFunction(e) && ((this._onMoveData = t), (this._onMoveCallback = e))
              : this.isFunction(t) && (this._onMoveCallback = t),
            this
          );
        }
        callOnMove() {
          this.isFunction(this._onMoveCallback) && this._onMoveCallback.call(this, this._onMoveData);
        }
        onMoving(t, e) {
          return (
            e
              ? this.isFunction(e) && ((this._onMovingData = t), (this._onMovingCallback = e))
              : this.isFunction(t) && (this._onMovingCallback = t),
            this
          );
        }
        callOnMoving() {
          this.isFunction(this._onMovingCallback) && this._onMovingCallback.call(this, this._onMovingData);
        }
        onContextMenu(t, e) {
          return (
            e
              ? this.isFunction(e) && ((this._onContextMenuData = t), (this._onContextMenuCallback = e))
              : this.isFunction(t) && (this._onContextMenuCallback = t),
            this
          );
        }
        shouldShowContextMenu() {
          return this.isFunction(this._onContextMenuCallback);
        }
        callOnContextMenu() {
          if (this.isFunction(this._onContextMenuCallback))
            return this._onContextMenuCallback.call(this, this._onContextMenuData);
        }
        remove() {
          (this._line._model.removeSource(this._line), delete this._line);
        }
      }
      class p extends o {
        constructor(t, e) {
          var o = e || p.createProperties(t.backgroundTheme().spawnOwnership());
          (super(t, o),
            (this._adapter = new d(this)),
            this.setSelectionEnabled(!0),
            Promise.all([i.e(6290), i.e(986), i.e(6668), i.e(1583)])
              .then(i.bind(i, 21681))
              .then(({ OrderPaneView: t }) => {
                this._setPaneViews([new t(this, this._model)]);
              }));
        }
        zorder() {
          return c;
        }
        isSpeciallyZOrderedSource() {
          return !0;
        }
        setPoint(t, e) {
          ((this._points[t] = e), this._normalizePoints());
        }
        addPoint(t, e) {
          return (
            this._points.push(t),
            (this._lastPoint = null),
            this._normalizePoints(),
            this.createServerPoints(),
            !0
          );
        }
        name() {
          return 'Order';
        }
        move(t, e, i, o) {
          var r =
            this._startMovingPoint &&
            this._currentMovingPoint &&
            this._startMovingPoint.logical.price !== this._currentMovingPoint.logical.price;
          (super.move(t, e, i, o), r && this._adapter.callOnMoving());
        }
        endMoving(t) {
          var e =
            this._startMovingPoint &&
            this._currentMovingPoint &&
            this._startMovingPoint.logical.price !== this._currentMovingPoint.logical.price;
          (super.endMoving(), !t && e && this._adapter.callOnMove());
        }
        // SCHIZO_TERMINAL: Add moveItem to support TP/SL bracket dragging with partial percentage
        moveItem(e, t, i) {
          if (this._dragCancelled) return;
          if (!t || !t.adapter) return;
          const price = t.adapter.coordinateToPrice(e.y);
          if (price === null) return;
          // Track starting X position for partial percentage calculation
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
          const partialPercent = partialEnabled
            ? this._calculateMagnetPercentage(this._chartWidth, this._dragStartX, e.x, t.adapter._partialPercents)
            : 100;
          // Store for finishMoveItem
          this._lastMoveItemData = { type: t.type, adapter: t.adapter, price: price, partialPercent: partialPercent };
          // Update brackets to show preview line with partial percentage
          const brackets = t.adapter._brackets || {};
          if (t.type === 'tp') {
            t.adapter.setBrackets({ ...brackets, takeProfit: price, takeProfitPartialPercent: partialPercent });
            t.adapter._onTPMoveCallback && t.adapter._onTPMoveCallback(price, partialPercent);
          } else if (t.type === 'sl') {
            t.adapter.setBrackets({ ...brackets, stopLoss: price, stopLossPartialPercent: partialPercent });
            t.adapter._onSLMoveCallback && t.adapter._onSLMoveCallback(price, partialPercent);
          }
        }
        // SCHIZO_TERMINAL: Calculate magnet percentage for partial TP/SL
        // 100% at startingPoint (straight up/down), decreasing as you move left OR right
        // Evenly spaced zones: 0, 55, 110, 165, 220 (55px each)
        //SCHIZO_TERMINAL: Calculate partial percentage based on custom partial percentages
        _calculateMagnetPercentage(width, startingPoint, currentX, template = [100, 75, 50, 25, 10]) {
          const percents =
            Array.isArray(template) && template.length === 5
              ? template
                  .map((value) => Math.min(100, Math.max(1, Math.round(Number(value)))))
                  .filter((value) => Number.isFinite(value))
                  .sort((a, b) => b - a)
              : [100, 75, 50, 25, 10];
          if (percents.length !== 5) return this._calculateMagnetPercentage(width, startingPoint, currentX);
          const deltaX = Math.abs(currentX - startingPoint);
          const index = Math.min(percents.length - 1, Math.max(0, Math.floor((deltaX + 27) / 55)));
          return percents[index];
        }
        finishMoveItem(t) {
          this._removeEscapeListener();
          this._dragStartX = null;
          this._chartWidth = null;
          if (this._dragCancelled) {
            this._dragCancelled = false;
            return;
          }
          if (!this._lastMoveItemData) return;
          const { type, adapter, price, partialPercent } = this._lastMoveItemData;
          adapter._dragStartX = null;
          adapter._dragCurrentX = null;
          const currentBrackets = adapter._brackets || {};
          if (type === 'tp') {
            // Clear TP preview but keep buttons visible
            adapter.setBrackets(currentBrackets.stopLoss !== undefined ? { stopLoss: currentBrackets.stopLoss } : {});
            adapter._onTPMoveEndCallback && adapter._onTPMoveEndCallback(price, partialPercent);
          } else if (type === 'sl') {
            // Clear SL preview but keep buttons visible
            adapter.setBrackets(
              currentBrackets.takeProfit !== undefined ? { takeProfit: currentBrackets.takeProfit } : {},
            );
            adapter._onSLMoveEndCallback && adapter._onSLMoveEndCallback(price, partialPercent);
          }
          this._lastMoveItemData = null;
        }
        cancelMoveItem() {
          this._removeEscapeListener();
          this._dragStartX = null;
          this._chartWidth = null;
          if (this._lastMoveItemData) {
            const { adapter } = this._lastMoveItemData;
            adapter._dragStartX = null;
            adapter._dragCurrentX = null;
            // Reset brackets to remove preview
            adapter.setBrackets({});
            this._lastMoveItemData = null;
          }
          this._dragCancelled = true;
        }
        // SCHIZO_TERMINAL: Add Escape key listener for cancelling TP/SL drag
        _addEscapeListener() {
          if (!this._escapeHandler) {
            this._escapeHandler = (e) => {
              if (e.key === 'Escape') {
                this.cancelMoveItem();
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
        // SCHIZO_TERMINAL: End moveItem support
        createPriceAxisView(t) {
          var e = { pointIndex: t, backgroundPropertyGetter: () => this._adapter.getLineColor() };
          return ((this._priceAxisView = new r(this, e)), this._priceAxisView);
        }
        paneViews() {
          // SCHIZO_TERMINAL: Skip rendering ghost order lines with default "0" quantity from saved state
          const qty = this._adapter && this._adapter._data && this._adapter._data.quantityText;
          if (qty === '0') return null;
          return TradingView.printing && !a.enabled('snapshot_trading_drawings')
            ? null
            : this._model.properties().tradingProperties.showOrders.value()
              ? l.prototype.paneViews.call(this)
              : null;
        }
        priceAxisViews(t, e) {
          // SCHIZO_TERMINAL: Skip rendering ghost order lines with default "0" quantity from saved state
          const qty = this._adapter && this._adapter._data && this._adapter._data.quantityText;
          if (qty === '0') return null;
          return TradingView.printing && !a.enabled('snapshot_trading_drawings')
            ? null
            : this._model.properties().tradingProperties.showOrders.value()
              ? l.prototype.priceAxisViews.call(this, t, e)
              : null;
        }
        adapter() {
          return this._adapter;
        }
        hasContextMenu() {
          return this._adapter.shouldShowContextMenu();
        }
        contextMenuItems() {
          return this._adapter.callOnContextMenu();
        }
        movable() {
          return Boolean(this._adapter._onMoveCallback);
        }
        formatter() {
          return this._formatter;
        }
        static createProperties(t, e) {
          var i = new s({ defaultName: 'linetoolorder', state: e, useUserPreferences: !1, theme: t });
          return (this._configureProperties(i), i);
        }
      }
      e.LineToolOrder = p;
    },
  },
]);
