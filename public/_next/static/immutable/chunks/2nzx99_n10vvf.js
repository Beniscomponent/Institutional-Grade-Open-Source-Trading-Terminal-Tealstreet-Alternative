;!function(){try { var e="undefined"!=typeof globalThis?globalThis:"undefined"!=typeof global?global:"undefined"!=typeof window?window:"undefined"!=typeof self?self:{},n=(new e.Error).stack;n&&((e._debugIds|| (e._debugIds={}))[n]="09a96bb6-4dab-d90e-3639-c476535f1f17")}catch(e){}}();
(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,697040,e=>{"use strict";let t=`// Simple Trading Dashboard
const Component = () => {
  const { ui, hooks, utils, constants } = api;
  const { Card, Row, Col, Statistic, Tag, Space, Typography } = ui;
  const { Text } = Typography;
  const { PositionSide } = constants;

  // Get data from hooks
  const [activeSymbol] = hooks.useActiveSymbol();
  const [account] = hooks.useActiveAccount();
  const positions = hooks.usePositions();
  const orders = hooks.useOrders();

  // Calculate simple metrics
  const metrics = React.useMemo(() => {
    const openPositions = positions.length;
    const pendingOrders = orders.filter((o) => o.status === 'open').length;
    const totalPnL = positions.reduce((sum, pos) => sum + (pos.unrealizedPnl || 0), 0);

    return {
      openPositions,
      pendingOrders,
      totalPnL,
    };
  }, [positions, orders]);

  return (
    <div style={{ padding: 'var(--spacing-base)' }}>
      <Space orientation="vertical" size="large" style={{ width: '100%' }}>
        {/* Account Info */}
        <Card size="small">
          <Space>
            <Text strong>Account:</Text>
            <Tag color="blue">{account || 'No Account'}</Tag>
            <Text strong>Symbol:</Text>
            <Tag color="green">{activeSymbol || 'No Symbol'}</Tag>
          </Space>
        </Card>

        {/* Key Metrics */}
        <Row gutter={16}>
          <Col span={8}>
            <Card>
              <Statistic title="Open Positions" value={metrics.openPositions} valueStyle={{ color: '#1890ff' }} />
            </Card>
          </Col>
          <Col span={8}>
            <Card>
              <Statistic title="Pending Orders" value={metrics.pendingOrders} valueStyle={{ color: '#faad14' }} />
            </Card>
          </Col>
          <Col span={8}>
            <Card>
              <Statistic
                title="Total PnL"
                value={metrics.totalPnL}
                precision={2}
                prefix="$"
                valueStyle={{
                  color: metrics.totalPnL >= 0 ? '#52c41a' : '#f5222d',
                }}
              />
            </Card>
          </Col>
        </Row>

        {/* Position Summary */}
        {positions.length > 0 && (
          <Card title="Active Positions" size="small">
            <Space orientation="vertical" style={{ width: '100%' }}>
              {positions.slice(0, 5).map((pos, index) => (
                <div
                  key={index}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '4px 0',
                    borderBottom: '1px solid #f0f0f0',
                  }}
                >
                  <Space>
                    <Tag color={pos.side === PositionSide.Long ? 'green' : 'red'}>
                      {pos.side === PositionSide.Long ? 'LONG' : 'SHORT'}
                    </Tag>
                    <Text>{pos.symbol}</Text>
                    <Text type="secondary">{utils.formatNumber(Math.abs(pos.contracts), 0)}</Text>
                  </Space>
                  <Text
                    strong
                    style={{
                      color: pos.unrealizedPnl >= 0 ? '#52c41a' : '#f5222d',
                    }}
                  >
                    {utils.formatCurrency(pos.unrealizedPnl || 0)}
                  </Text>
                </div>
              ))}
              {positions.length > 5 && (
                <Text type="secondary" style={{ textAlign: 'center' }}>
                  ...and {positions.length - 5} more positions
                </Text>
              )}
            </Space>
          </Card>
        )}
      </Space>
    </div>
  );
};

Component;`,o=`import { CustomOptions } from "global-types";
const { ui } = api;
const { Card, Space, Typography, Tag, Button, Divider, Alert } = ui;
const { Text: AntText, Paragraph } = Typography;

const Component = () => {
  // When you type "global." in Monaco editor, you'll see:
  // - defaultOptions: with typed properties
  // - utils: with all methods and their signatures
  // - hooks: with proper return types
  // - constants: with literal types for values
  // - RiskManager: as a typed class

  // Access global exports with full type support
  const { defaultOptions, utils, hooks: globalHooks, constants, RiskManager, TestComponent } = global;

  if (!defaultOptions || !utils || !globalHooks || !constants || !RiskManager || !TestComponent) {
    return (
      <Space orientation="vertical" style={{ width: '100%', padding: 'var(--spacing-base)' }}>
        <Alert
          type="info"
          message="Global module required"
          description="Load a global module that exports defaultOptions, utils, hooks, constants, RiskManager, and TestComponent to run this example."
        />
      </Space>
    );
  }

  // TypeScript knows the exact signature of formatPrice!
  // utils.formatPrice: (price: number, decimals?: number) => string
  const formattedPrice = utils.formatPrice(1234.567, 3);

  // Access default options with proper types
  const autoTradeEnabled = defaultOptions.autoTrade;
  const currentRiskLevel = defaultOptions.riskLevel;

  // Access constants with proper types
  // TypeScript knows MAX_POSITION_SIZE is a number
  const maxSize = constants.MAX_POSITION_SIZE;

  // TypeScript knows RISK_LEVELS properties
  const lowRisk = constants.RISK_LEVELS.LOW;

  // Use hooks with proper typing
  const [counter, setCounter] = globalHooks.useSharedCounter();
  const [settings, setSettings] = globalHooks.useSharedSettings();

  // Instantiate typed classes
  const riskManager = new RiskManager(2);
  const stopLoss = riskManager.calculateStopLoss(100, 2);
  const isAcceptable = riskManager.isRiskAcceptable(1.5);

  return (
    <Space orientation="vertical" style={{ width: '100%', padding: 'var(--spacing-base)' }} size="large">
      <Card title="TypeScript-Powered Global Module" size="small">
        <Paragraph>
          This example demonstrates the improved type extraction system. The global module's exports are now fully typed
          in Monaco!
        </Paragraph>
        <Alert
          type="info"
          message="Try this in the editor:"
          description={
            <Space orientation="vertical">
              <AntText code>global.</AntText>
              <AntText>↑ Type this and see all available exports with their types!</AntText>
              <AntText code>global.utils.</AntText>
              <AntText>↑ See all utility functions with parameter hints!</AntText>
              <AntText code>global.constants.RISK_LEVELS.</AntText>
              <AntText>↑ See exact property names and values!</AntText>
            </Space>
          }
        />
      </Card>

      <TestComponent />

      <Card title="Using Typed Utilities" size="small">
        <Space orientation="vertical" style={{ width: '100%' }}>
          <div>
            <AntText strong>Formatted Price: </AntText>
            <Tag color="blue">{formattedPrice}</Tag>
            <AntText type="secondary"> (utils.formatPrice with type hints)</AntText>
          </div>

          <div>
            <AntText strong>Stop Loss Price: </AntText>
            <Tag color="red">{stopLoss.toFixed(2)}</Tag>
            <AntText type="secondary"> (calculated by RiskManager class)</AntText>
          </div>

          <div>
            <AntText strong>Risk Acceptable: </AntText>
            <Tag color={isAcceptable ? 'green' : 'red'}>{isAcceptable ? 'YES' : 'NO'}</Tag>
            <AntText type="secondary"> (1.5% risk check)</AntText>
          </div>
        </Space>
      </Card>

      <Card title="Using Typed Constants & Options" size="small">
        <Space orientation="vertical" style={{ width: '100%' }}>
          <div>
            <AntText strong>Default Options: </AntText>
            <Space>
              <Tag color={autoTradeEnabled ? 'green' : 'red'}>Auto Trade: {autoTradeEnabled ? 'ON' : 'OFF'}</Tag>
              <Tag color="blue">Risk Level: {currentRiskLevel}</Tag>
            </Space>
          </div>

          <Divider />

          <div>
            <AntText strong>Max Position Size: </AntText>
            <Tag>{maxSize.toLocaleString()}</Tag>
            <AntText type="secondary"> (number type)</AntText>
          </div>

          <div>
            <AntText strong>Min Position Size: </AntText>
            <Tag>{constants.MIN_POSITION_SIZE}</Tag>
            <AntText type="secondary"> (number type)</AntText>
          </div>

          <div>
            <AntText strong>Default Leverage: </AntText>
            <Tag color="blue">{constants.DEFAULT_LEVERAGE}x</Tag>
            <AntText type="secondary"> (number type)</AntText>
          </div>

          <div>
            <AntText strong>Risk Levels: </AntText>
            <Space>
              <Tag color="green">LOW: {constants.RISK_LEVELS.LOW}</Tag>
              <Tag color="orange">MEDIUM: {constants.RISK_LEVELS.MEDIUM}</Tag>
              <Tag color="red">HIGH: {constants.RISK_LEVELS.HIGH}</Tag>
            </Space>
          </div>
        </Space>
      </Card>

      <Card title="Using Typed Hooks" size="small">
        <Space direction="vertical" style={{ width: '100%' }}>
          <div>
            <AntText strong>Shared Counter: </AntText>
            <Tag color="blue" style={{ fontSize: 'var(--font-size-h3)' }}>
              {counter}
            </Tag>
            <Button size="small" onClick={() => setCounter(counter + 1)} style={{ marginLeft: 'var(--spacing-sm)' }}>
              Increment
            </Button>
            <AntText type="secondary" style={{ marginLeft: 'var(--spacing-sm)' }}>
              (TypeScript knows this is a number)
            </AntText>
          </div>

          <Divider />

          <div>
            <AntText strong>Shared Settings (CustomOptions):</AntText>
            <div style={{ marginTop: 'var(--spacing-sm)' }}>
              <Space>
                <AntText>Auto Trade: </AntText>
                <Tag color={settings?.autoTrade ? 'green' : 'red'}>{settings?.autoTrade ? 'ON' : 'OFF'}</Tag>
                <Button
                  size="small"
                  onClick={() =>
                    setSettings({
                      ...settings,
                      autoTrade: !settings?.autoTrade,
                    })
                  }
                >
                  Toggle
                </Button>
              </Space>
            </div>
            <div style={{ marginTop: 'var(--spacing-sm)' }}>
              <Space>
                <AntText>Risk Level: </AntText>
                <Tag color="blue">{settings?.riskLevel || 1}</Tag>
                <Button
                  size="small"
                  onClick={() =>
                    setSettings({
                      ...settings,
                      riskLevel: ((settings?.riskLevel || 0) % 5) + 1,
                    })
                  }
                >
                  Adjust
                </Button>
              </Space>
            </div>
          </div>
        </Space>
      </Card>
    </Space>
  );
};

Component;`,s=`// Advanced Position Monitor with Risk Management
import { DisplayedPosition } from "api-types";
const { ui, hooks, utils, components, icons, constants } = api;
const { useState, useMemo } = React;
const { Table, Tag, Card, Row, Col, Statistic, Progress, Space, Tooltip, Alert, Select } = ui;
const { WarningOutlined } = icons;
const { ColoredNumber } = components;
const { PositionSide } = constants;
const templateStyles = {
  container: { padding: 'var(--spacing-base)' },
  symbolCell: { display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xs)' },
  symbolRow: { display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)' },
  symbolTag: { margin: 0 },
  symbolName: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 },
  secondaryText: { opacity: 0.6 },
  priceChange: { marginLeft: 4 },
  pnlValue: { fontWeight: 'bold' },
  alertMargin: { marginTop: 'var(--spacing-base)' },
  filterCard: { marginTop: 'var(--spacing-base)', marginBottom: 'var(--spacing-base)' },
  accountSelect: { width: 200 },
  fullWidth: { width: '100%' },
  sectionTitle: { fontSize: 'var(--font-size-h3)', fontWeight: 'var(--font-weight-medium)' },
  riskSummary: { width: '100%', marginTop: 'var(--spacing-base)' },
  statisticSuffix: { fontSize: 'var(--font-size-body)', marginLeft: 'var(--spacing-sm)' },
} as const;

const Component = () => {
  const theme = hooks.useTheme();
  const positions = hooks.usePositions();
  const combinedBalance = hooks.useCombinedBalance() || { total: 0, upnl: 0 };
  const activeAccounts = hooks.useActiveAccounts() || [];

  const [selectedAccount, setSelectedAccount] = useState('all');
  const [sortConfig, setSortConfig] = useState({ key: 'unrealizedPnl', direction: 'descend' });

  const filteredPositions = useMemo(() => {
    return selectedAccount === 'all' ? positions : positions.filter((p) => p.account === selectedAccount);
  }, [positions, selectedAccount]);

  const riskMetrics = useMemo(() => {
    const accountMetrics: Record<
      string,
      {
        totalNotional: number;
        totalPnl: number;
        maxLeverage: number;
        positionCount: number;
        longExposure: number;
        shortExposure: number;
      }
    > = {};

    filteredPositions.forEach((pos) => {
      if (!accountMetrics[pos.account]) {
        accountMetrics[pos.account] = {
          totalNotional: 0,
          totalPnl: 0,
          maxLeverage: 0,
          positionCount: 0,
          longExposure: 0,
          shortExposure: 0,
        };
      }

      const metrics = accountMetrics[pos.account];
      metrics.totalNotional += pos.notional || 0;
      metrics.totalPnl += pos.unrealizedPnl || 0;
      metrics.maxLeverage = Math.max(metrics.maxLeverage, pos.leverage || 0);
      metrics.positionCount += 1;

      if (pos.side === PositionSide.Long) {
        metrics.longExposure += pos.notional || 0;
      } else {
        metrics.shortExposure += pos.notional || 0;
      }
    });

    return accountMetrics;
  }, [filteredPositions]);

  const totalMetrics = useMemo(() => {
    return {
      totalPnl: filteredPositions.reduce((sum: number, p) => sum + (p.unrealizedPnl || 0), 0),
      totalNotional: filteredPositions.reduce((sum: number, p) => sum + (p.notional || 0), 0),
      avgLeverage:
        filteredPositions.length > 0
          ? filteredPositions.reduce((sum: number, p) => sum + (p.leverage || 0), 0) / filteredPositions.length
          : 0,
      maxDrawdown: Math.min(0, ...filteredPositions.map((p) => p.unrealizedPnl || 0)),
    };
  }, [filteredPositions]);

  const columns = [
    {
      title: 'Account',
      dataIndex: 'account',
      key: 'account',
      width: 120,
      render: (account: string) => {
        const parts = account.split(':');
        return <Tag>{parts[1] || account}</Tag>;
      },
    },
    {
      title: 'Symbol',
      dataIndex: 'symbol',
      key: 'symbol',
      fixed: 'left',
      width: 200,
      render: (symbol: string, record: DisplayedPosition) => (
        <div style={templateStyles.symbolCell}>
          <div style={templateStyles.symbolRow}>
            <Tag
              color={record.side === api.constants.PositionSide.Long ? 'green' : 'red'}
              style={templateStyles.symbolTag}
            >
              {record.side === api.constants.PositionSide.Long ? 'LONG' : 'SHORT'}
            </Tag>
            <strong style={templateStyles.symbolName}>{symbol}</strong>
          </div>
          {record.leverage > 10 && (
            <Tooltip title="High leverage position">
              <Tag color="warning" icon={<WarningOutlined />} style={templateStyles.symbolTag}>
                {record.leverage.toFixed(1)}x
              </Tag>
            </Tooltip>
          )}
        </div>
      ),
    },
    {
      title: 'Size',
      key: 'contracts',
      width: 150,
      render: (_: any, record: DisplayedPosition) => (
        <div>
          <div>{utils.formatNumber(record.contracts)}</div>
          <small style={templateStyles.secondaryText}>{utils.formatCurrency(record.notional)}</small>
        </div>
      ),
      sorter: (a: DisplayedPosition, b: DisplayedPosition) => (a.notional || 0) - (b.notional || 0),
    },
    {
      title: 'Entry / Last',
      key: 'entryPrice',
      width: 150,
      render: (_: any, record: DisplayedPosition) => {
        const last = record.ticker?.last || api.utils.getTicker(record.symbol, record.account)?.last || 0;
        return (
          <div>
            <div>{utils.formatNumber(record.entryPrice)}</div>
            <div
              style={{
                color:
                  record.side === PositionSide.Long
                    ? last > record.entryPrice
                      ? '#52c41a'
                      : '#f5222d'
                    : last < record.entryPrice
                      ? '#52c41a'
                      : '#f5222d',
              }}
            >
              {utils.formatNumber(last)}
              {last && record.entryPrice && (
                <small style={templateStyles.priceChange}>
                  ({utils.formatPercent(((last - record.entryPrice) / record.entryPrice) * 100)})
                </small>
              )}
            </div>
          </div>
        );
      },
    },
    {
      title: 'Unrealized PnL',
      dataIndex: 'unrealizedPnl',
      key: 'unrealizedPnl',
      width: 150,
      render: (pnl: number, record: DisplayedPosition) => (
        <ColoredNumber
          value={pnl}
          children={
            <>
              <div style={templateStyles.pnlValue}>{utils.formatCurrency(pnl)}</div>

              <small>{utils.formatPercent((record.unrealizedPnl / record.notional) * record.leverage * 100)}</small>
            </>
          }
        />
      ),
      sorter: (a: DisplayedPosition, b: DisplayedPosition) => (a.unrealizedPnl || 0) - (b.unrealizedPnl || 0),
      defaultSortOrder: 'descend',
    },
    {
      title: 'Margin',
      key: 'margin',
      width: 120,
      render: (_: any, record: DisplayedPosition) => {
        const margin = record.notional / (record.leverage || 1);
        return utils.formatCurrency(margin);
      },
      sorter: (a: DisplayedPosition, b: DisplayedPosition) => {
        const aMargin = a.notional / (a.leverage || 1);
        const bMargin = b.notional / (b.leverage || 1);
        return aMargin - bMargin;
      },
    },
    {
      title: 'Risk Score',
      key: 'risk',
      width: 120,
      render: (_: number, record: DisplayedPosition) => {
        const riskScore = Math.min(
          100,
          (record.leverage || 0) * 5 + Math.abs(((record.unrealizedPnl || 0) / (record.notional || 1)) * 100),
        );
        const color = riskScore < 30 ? '#52c41a' : riskScore < 60 ? '#faad14' : '#f5222d';
        return (
          <Progress
            percent={riskScore}
            strokeColor={color}
            size="small"
            format={(percent?: number) => \`\${(percent || 0).toFixed(0)}\`}
          />
        );
      },
    },
  ];

  return (
    <div style={templateStyles.container}>
      {/* Summary Cards */}
      <Row gutter={[16, 16]}>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Unrealized PnL"
              value={totalMetrics.totalPnl}
              precision={2}
              prefix="$"
              valueStyle={{
                color: totalMetrics.totalPnl >= 0 ? '#3f8600' : '#cf1322',
              }}
              suffix={
                <small style={templateStyles.statisticSuffix}>
                  ({utils.formatPercent((totalMetrics.totalPnl / combinedBalance.total) * 100)})
                </small>
              }
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Exposure"
              value={totalMetrics.totalNotional}
              precision={0}
              prefix="$"
              suffix={<small style={templateStyles.statisticSuffix}>{totalMetrics.avgLeverage.toFixed(1)}x avg</small>}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Open Positions"
              value={filteredPositions.length}
              suffix={
                <small style={templateStyles.statisticSuffix}>across {Object.keys(riskMetrics).length} accounts</small>
              }
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Max Drawdown"
              value={totalMetrics.maxDrawdown}
              precision={2}
              prefix="$"
              valueStyle={{ color: '#cf1322' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Risk Alerts */}
      {Object.entries(riskMetrics).some(([_, m]: [string, any]) => m.maxLeverage > 10) && (
        <Alert
          message="High Leverage Warning"
          description="One or more positions have leverage exceeding 10x. Consider reducing position size."
          type="warning"
          showIcon
          style={templateStyles.alertMargin}
        />
      )}

      {/* Account Filter */}
      <Card style={templateStyles.filterCard}>
        <Space>
          <span>Filter by Account:</span>
          <Select value={selectedAccount} onChange={setSelectedAccount} style={templateStyles.accountSelect}>
            <Select.Option value="all">All Accounts</Select.Option>
            {activeAccounts.map((acc: string) => (
              <Select.Option key={acc} value={acc}>
                {acc.split(':')[1] || acc}
              </Select.Option>
            ))}
          </Select>
        </Space>
      </Card>

      {/* Positions Table */}
      <Space orientation="vertical" style={templateStyles.fullWidth}>
        <div className="sectionTitle" style={templateStyles.sectionTitle}>
          Open Positions
        </div>
        <Table
          dataSource={filteredPositions}
          columns={columns}
          rowKey={(record: DisplayedPosition): string => \`\${record.account}-\${record.symbol}-\${record.side}\`}
          pagination={false}
          scroll={{ x: 'max-content', y: 400 }}
          size="small"
          onChange={(pagination: any, filters: any, sorter: any) => {
            setSortConfig({
              key: sorter.field,
              direction: sorter.order,
            });
          }}
        />
      </Space>

      {/* Account Risk Summary */}
      <Space orientation="vertical" style={templateStyles.riskSummary}>
        <div className="sectionTitle" style={templateStyles.sectionTitle}>
          Risk Summary by Account
        </div>
        <Table
          dataSource={Object.entries(riskMetrics).map(([account, metrics]: [string, any]) => ({
            account,
            ...metrics,
          }))}
          columns={[
            { title: 'Account', dataIndex: 'account', key: 'account' },
            { title: 'Positions', dataIndex: 'positionCount', key: 'positionCount' },
            {
              title: 'Total Notional',
              dataIndex: 'totalNotional',
              key: 'totalNotional',
              render: (val: number) => utils.formatCurrency(val),
            },
            {
              title: 'Total PnL',
              dataIndex: 'totalPnl',
              key: 'totalPnl',
              render: (val: number) => <ColoredNumber value={val} children={utils.formatCurrency(val)} />,
            },
            {
              title: 'Max Leverage',
              dataIndex: 'maxLeverage',
              key: 'maxLeverage',
              render: (val: number) => <Tag color={utils.getLeverageColor(val, theme)}>{val.toFixed(1)}x</Tag>,
            },
            {
              title: 'Long/Short Exposure',
              key: 'exposure',
              render: (_: any, record: any) => (
                <Space>
                  <Tag color="green">{utils.abbreviateNumber(record.longExposure)}</Tag>
                  <Tag color="red">{utils.abbreviateNumber(record.shortExposure)}</Tag>
                </Space>
              ),
            },
          ]}
          rowKey="account"
          pagination={false}
          scroll={{ x: 'max-content' }}
          size="small"
        />
      </Space>
    </div>
  );
};

Component;`,i=`// Basic Module Template
const { ui, hooks } = api;
const { useState } = React;
const { Button, Space } = ui;

const Component = () => {
  const [count, setCount] = useState(0);
  const [activeSymbol] = hooks.useActiveSymbol();
  const [activeAccount] = hooks.useActiveAccount();

  return (
    <Space orientation="vertical" style={{ width: '100%', padding: 'var(--spacing-base)' }}>
      <h3>My Module</h3>
      <div>Symbol: {activeSymbol || 'None selected'}</div>
      <div>Account: {activeAccount || 'None selected'}</div>

      <div>Count: {count}</div>
      <Button onClick={() => setCount(count + 1)} children="Increment" />
    </Space>
  );
};

Component;`,r=`// Multi-Account Dashboard
import { DisplayedPosition } from "api-types";
const { ui, hooks, utils, components, constants, lodash } = api;
const { useState, useMemo } = React;
const { Card, Table, Tag, Row, Col, Statistic, Select, Space } = ui;
const { ColoredNumber } = components;
const { PositionSide } = constants;

const Component = () => {
  const activeAccounts = hooks.useActiveAccounts();
  const allPositions = hooks.usePositions();
  const combinedBalance = hooks.useCombinedBalance() || { total: 0, free: 0, used: 0, upnl: 0 };

  const [selectedAccount, setSelectedAccount] = useState('all');

  // Group positions by account
  const accountData = useMemo(() => {
    if (!allPositions || !Array.isArray(allPositions)) return [];
    if (!activeAccounts || !Array.isArray(activeAccounts)) return [];

    const grouped = lodash.groupBy(allPositions, (p: DisplayedPosition) => p.account);

    return activeAccounts.map((account: string) => {
      const positions = grouped[account] || [];
      // Use a simplified balance approach to avoid calling hooks inside useMemo
      const balance = { total: 0, free: 0, used: 0, upnl: 0 };

      const stats = positions.reduce(
        (acc, pos) => ({
          totalNotional: acc.totalNotional + (pos.notional || 0),
          totalPnl: acc.totalPnl + (pos.unrealizedPnl || 0),
          longCount: acc.longCount + (pos.side === PositionSide.Long ? 1 : 0),
          shortCount: acc.shortCount + (pos.side === PositionSide.Short ? 1 : 0),
        }),
        { totalNotional: 0, totalPnl: 0, longCount: 0, shortCount: 0 },
      );

      return {
        account,
        exchange: account.split(':')[0],
        name: account.split(':')[1] || account,
        balance: balance.total || 0,
        free: balance.free || 0,
        upnl: stats.totalPnl,
        positionCount: positions.length,
        ...stats,
      };
    });
  }, [activeAccounts, allPositions]);

  // Filter positions
  const displayPositions = useMemo(() => {
    if (!allPositions || !Array.isArray(allPositions)) return [];
    return selectedAccount === 'all' ? allPositions : allPositions.filter((p) => p.account === selectedAccount);
  }, [allPositions, selectedAccount]);

  const accountColumns = [
    {
      title: 'Account',
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record: any) => (
        <Space>
          <Tag>{record.exchange}</Tag>
          <strong>{name}</strong>
        </Space>
      ),
    },
    {
      title: 'Balance',
      dataIndex: 'balance',
      key: 'balance',
      render: (val: number) => utils.formatCurrency(val),
    },
    {
      title: 'Free',
      dataIndex: 'free',
      key: 'free',
      render: (val: number) => utils.formatCurrency(val),
    },
    {
      title: 'Unrealized PnL',
      dataIndex: 'upnl',
      key: 'upnl',
      render: (val: number) => <ColoredNumber value={val} children={utils.formatCurrency(val)} />,
    },
    {
      title: 'Positions',
      key: 'positions',
      render: (_: any, record: any) => (
        <Space>
          <Tag color="green">{record.longCount} L</Tag>
          <Tag color="red">{record.shortCount} S</Tag>
        </Space>
      ),
    },
    {
      title: 'Exposure',
      dataIndex: 'totalNotional',
      key: 'totalNotional',
      render: (val: number) => utils.formatCurrency(val),
    },
  ];

  const positionColumns = [
    {
      title: 'Account',
      dataIndex: 'account',
      key: 'account',
      render: (account: string) => <Tag>{account.split(':')[1] || account}</Tag>,
    },
    {
      title: 'Symbol',
      dataIndex: 'symbol',
      key: 'symbol',
      render: (symbol: string, record: DisplayedPosition) => (
        <Space>
          <Tag color={record.side === PositionSide.Long ? 'green' : 'red'}>
            {record.side === PositionSide.Long ? 'L' : 'S'}
          </Tag>
          {symbol}
        </Space>
      ),
    },
    {
      title: 'Size',
      dataIndex: 'contracts',
      key: 'contracts',
      render: (val: number, record: DisplayedPosition) => (
        <div>
          <div>{utils.formatNumber(val)}</div>
          <small style={{ opacity: 0.6 }}>{utils.formatCurrency(record.notional)}</small>
        </div>
      ),
    },
    {
      title: 'PnL',
      dataIndex: 'unrealizedPnl',
      key: 'pnl',
      render: (pnl: number, record: DisplayedPosition) => (
        <ColoredNumber
          value={pnl}
          children={
            <>
              <div>{utils.formatCurrency(pnl)}</div>
              <small>{utils.formatPercent((pnl / (record.notional || 1)) * (record.leverage || 1))}</small>
            </>
          }
        />
      ),
    },
  ];

  return (
    <div style={{ padding: 'var(--spacing-base)' }}>
      {/* Summary Stats */}
      <Row gutter={16}>
        <Col span={6}>
          <Card>
            <Statistic title="Total Balance" value={combinedBalance.total} precision={2} prefix="$" />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="Free Balance" value={combinedBalance.free} precision={2} prefix="$" />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Unrealized PnL"
              value={combinedBalance.upnl}
              precision={2}
              prefix="$"
              valueStyle={{
                color: combinedBalance.upnl >= 0 ? '#3f8600' : '#cf1322',
              }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="Active Accounts" value={activeAccounts.length} />
          </Card>
        </Col>
      </Row>

      {/* Account Summary */}
      <Space orientation="vertical" style={{ width: '100%', marginTop: 'var(--spacing-base)' }}>
        <div style={{ fontSize: 'var(--font-size-h3)', fontWeight: 'var(--font-weight-medium)' }}>Account Summary</div>
        <Table
          dataSource={accountData}
          columns={accountColumns}
          rowKey="account"
          pagination={false}
          scroll={{ x: 'max-content' }}
          size="small"
        />
      </Space>

      {/* Position Filter */}
      <div style={{ marginTop: 'var(--spacing-base)', marginBottom: 'var(--spacing-base)' }}>
        <Space>
          <span>Filter Positions:</span>
          <Select value={selectedAccount} onChange={setSelectedAccount} style={{ width: 200 }}>
            <Select.Option value="all">All Accounts</Select.Option>
            {activeAccounts && activeAccounts.map
              ? activeAccounts.map((acc: string) => (
                  <Select.Option key={acc} value={acc}>
                    {acc.split(':')[1] || acc}
                  </Select.Option>
                ))
              : null}
          </Select>
        </Space>
      </div>

      {/* All Positions */}
      <Space orientation="vertical" style={{ width: '100%' }}>
        <div style={{ fontSize: 'var(--font-size-h3)', fontWeight: 'var(--font-weight-medium)' }}>Open Positions ({displayPositions.length})</div>
        <Table
          dataSource={displayPositions}
          columns={positionColumns}
          rowKey={(record: DisplayedPosition): string => \`\${record.account}-\${record.symbol}-\${record.side}\`}
          pagination={{ pageSize: 20 }}
          scroll={{ x: 'max-content' }}
          size="small"
        />
      </Space>
    </div>
  );
};

Component;`,a=`// Orderbook Viewer
import { OrderBookOrders } from "api-types";
const Component = () => {
  const { ui, hooks, utils } = api;
  const { useState, useMemo } = React;
  const { Card, Table, Progress, Space, Statistic, Row, Col, Select } = ui;

  const [activeSymbol] = hooks.useActiveSymbol();
  const [activeAccount] = hooks.useActiveAccount();
  const market = hooks.useMarket(activeSymbol, activeAccount);
  const orderbook = hooks.useOrderbook();

  // Grouping options
  const [grouping, setGrouping] = useState(1);
  const groupingOptions = useMemo(() => {
    if (!market) return [{ value: 1, label: '1' }];

    // market.precision.price is already the tick size (e.g., 0.01, 0.001)
    const tickSize = market.precision?.price || 0.01;
    const options = [
      { value: 1, label: '1' },
      { value: 10, label: '10' },
      { value: 50, label: '50' },
      { value: 100, label: '100' },
      { value: 500, label: '500' },
      { value: 1000, label: '1000' },
    ];

    // Filter out grouping options smaller than tick size
    return options.filter((opt) => opt.value >= 1 / tickSize);
  }, [market]);

  // Group orders by price level
  const groupOrders = React.useCallback(
    (orders: any[], type: string) => {
      if (!orders || grouping === 1) return orders;

      const grouped = new Map();

      orders.forEach((order: any) => {
        const price = Array.isArray(order) ? order[0] : order.price;
        const amount = Array.isArray(order) ? order[1] : order.amount;

        // Round price to grouping level
        const groupedPrice =
          type === 'bid' ? Math.floor(price / grouping) * grouping : Math.ceil(price / grouping) * grouping;

        if (grouped.has(groupedPrice)) {
          const existing = grouped.get(groupedPrice);
          grouped.set(groupedPrice, existing + amount);
        } else {
          grouped.set(groupedPrice, amount);
        }
      });

      // Convert back to array format
      const result = Array.from(grouped.entries()).map(([price, amount]: [number, number]) => [price, amount]);

      // Sort appropriately
      return type === 'bid' ? result.sort((a, b) => b[0] - a[0]) : result.sort((a, b) => a[0] - b[0]);
    },
    [grouping],
  );

  // Group the orderbook data
  const groupedBids = useMemo(() => groupOrders(orderbook?.bids || [], 'bid'), [orderbook?.bids, groupOrders]);
  const groupedAsks = useMemo(() => groupOrders(orderbook?.asks || [], 'ask'), [orderbook?.asks, groupOrders]);

  // Calculate max size for visualization
  const maxSize = useMemo(() => {
    const allSizes = [...groupedBids, ...groupedAsks].map((o) => (typeof o.amount !== 'undefined' ? o.amount : o[1]));
    return Math.max(...allSizes, 1);
  }, [groupedBids, groupedAsks]);

  // Calculate spread
  const spread = useMemo(() => {
    if (groupedAsks[0] && groupedBids[0]) {
      const askPrice = typeof groupedAsks[0].price !== 'undefined' ? groupedAsks[0].price : groupedAsks[0][0];
      const bidPrice = typeof groupedBids[0].price !== 'undefined' ? groupedBids[0].price : groupedBids[0][0];
      return askPrice - bidPrice;
    }
    return 0;
  }, [groupedAsks, groupedBids]);

  // Calculate stats
  const stats = useMemo(() => {
    const asks = orderbook?.asks || [];
    const bids = orderbook?.bids || [];

    // Calculate spread percent
    const bestAsk = asks[0];
    const bestBid = bids[0];
    let spreadPercent = 0;

    if (bestAsk && bestBid) {
      const askPrice = Array.isArray(bestAsk) ? bestAsk[0] : (bestAsk as any).price;
      const bidPrice = Array.isArray(bestBid) ? bestBid[0] : (bestBid as any).price;
      spreadPercent = (spread / askPrice) * 100;
    }

    // Calculate volumes
    const calculateVolume = (orders: OrderBookOrders[]) => {
      return orders.slice(0, 10).reduce((sum: number, order) => {
        const amount = Array.isArray(order) ? order[1] : order.amount;
        const price = Array.isArray(order) ? order[0] : order.price;
        return sum + amount * price;
      }, 0);
    };

    const bidVolume = calculateVolume(bids);
    const askVolume = calculateVolume(asks);
    const imbalance = bidVolume + askVolume > 0 ? ((bidVolume - askVolume) / (bidVolume + askVolume)) * 100 : 0;

    return { spreadPercent, bidVolume, askVolume, imbalance };
  }, [orderbook, spread]);

  const bidColumns = [
    {
      title: 'Size',
      key: 'size',
      align: 'right',
      width: '30%',
      render: (record: any) => {
        const size = typeof record.amount !== 'undefined' ? record.amount : record[1];
        return utils.formatNumber(size, 0);
      },
    },
    {
      title: 'Total',
      key: 'total',
      align: 'right',
      width: '30%',
      render: (_: any, record: any, index: number) => {
        const total = groupedBids
          .slice(0, index + 1)
          .reduce((sum: number, bid) => sum + (typeof bid.amount !== 'undefined' ? bid.amount : bid[1]), 0);
        return utils.formatNumber(total, 0);
      },
    },
    {
      title: 'Price',
      key: 'price',
      align: 'right',
      width: '30%',
      render: (record: any) => {
        const price = typeof record.price !== 'undefined' ? record.price : record[0];
        return <span style={{ color: '#52c41a', fontWeight: 'bold' }}>{utils.formatNumber(price, 2)}</span>;
      },
    },
    {
      title: '',
      key: 'depth',
      width: '10%',
      render: (_: any, record: any) => (
        <Progress
          percent={((typeof record.amount !== 'undefined' ? record.amount : record[1]) / maxSize) * 100}
          showInfo={false}
          strokeColor="#52c41a"
          size="small"
        />
      ),
    },
  ];

  const askColumns = [
    {
      title: '',
      key: 'depth',
      width: '10%',
      render: (_: any, record: any) => (
        <Progress
          percent={((typeof record.amount !== 'undefined' ? record.amount : record[1]) / maxSize) * 100}
          showInfo={false}
          strokeColor="#f5222d"
          size="small"
          style={{ transform: 'scaleX(-1)' }}
        />
      ),
    },
    {
      title: 'Price',
      key: 'price',
      align: 'left',
      width: '30%',
      render: (record: any) => {
        const price = typeof record.price !== 'undefined' ? record.price : record[0];
        return <span style={{ color: '#f5222d', fontWeight: 'bold' }}>{utils.formatNumber(price, 2)}</span>;
      },
    },
    {
      title: 'Size',
      key: 'size',
      align: 'left',
      width: '30%',
      render: (record: any) => {
        const size = typeof record.amount !== 'undefined' ? record.amount : record[1];
        return utils.formatNumber(size, 0);
      },
    },
    {
      title: 'Total',
      key: 'total',
      align: 'left',
      width: '30%',
      render: (_: any, record: any, index: number) => {
        const total = groupedAsks
          .slice(0, index + 1)
          .reduce((sum: number, ask) => sum + (typeof ask.amount !== 'undefined' ? ask.amount : ask[1]), 0);
        return utils.formatNumber(total, 0);
      },
    },
  ];

  return (
    <div style={{ padding: 'var(--spacing-base)' }}>
      {/* Stats Cards */}
      <Row gutter={16} style={{ marginBottom: 'var(--spacing-base)' }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="Spread"
              value={spread}
              precision={market?.precision?.price || 2}
              suffix={\`(\${stats.spreadPercent.toFixed(3)}%)\`}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Order Imbalance"
              value={stats.imbalance}
              precision={1}
              suffix="%"
              valueStyle={{
                color: stats.imbalance > 0 ? '#52c41a' : '#f5222d',
              }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Bid Volume"
              value={stats.bidVolume}
              precision={0}
              prefix="$"
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic
              title="Ask Volume"
              value={stats.askVolume}
              precision={0}
              prefix="$"
              valueStyle={{ color: '#f5222d' }}
            />
          </Card>
        </Col>
      </Row>

      <Card
        title={
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Space>
              <span>Orderbook - {market?.symbol || 'No Market'}</span>
              <Statistic value={spread} precision={2} prefix="Spread: $" valueStyle={{ fontSize: 'var(--font-size-body)' }} />
            </Space>
            <Space>
              <span>Grouping:</span>
              <Select
                value={grouping}
                onChange={setGrouping}
                options={groupingOptions}
                style={{ width: 100 }}
                size="small"
              />
            </Space>
          </div>
        }
      >
        <div style={{ display: 'flex', gap: 'var(--spacing-base)' }}>
          <div style={{ flex: 1 }}>
            <Table
              dataSource={groupedBids.slice(0, 10)}
              columns={bidColumns}
              pagination={false}
              size="small"
              showHeader={false}
              rowKey={(record: any) => \`bid-\${record.price || record[0]}\`}
            />
          </div>
          <div style={{ flex: 1 }}>
            <Table
              dataSource={groupedAsks.slice(0, 10)}
              columns={askColumns}
              pagination={false}
              size="small"
              showHeader={false}
              rowKey={(record: any) => \`ask-\${record.price || record[0]}\`}
            />
          </div>
        </div>
      </Card>
    </div>
  );
};

Component;`,n=`// Portfolio Overview Module
import { DisplayedPosition } from "api-types";
const { ui, hooks, utils, components, constants } = api;
const { useMemo } = React;
const { Card, Statistic, Row, Col, Table, Tag, Progress, Divider, Space } = ui;
const { ColoredNumber } = components;
const { formatCurrency } = utils;
const { PositionSide } = constants;

const Component = () => {
  const theme = hooks.useTheme();
  const positions = hooks.usePositions();
  const orders = hooks.useOrders();
  const combinedBalance = hooks.useCombinedBalance();

  // Calculate portfolio metrics
  const metrics = useMemo(() => {
    const longExposure = positions
      .filter((p) => p.side === PositionSide.Long)
      .reduce((sum: number, p) => sum + p.notional, 0);

    const shortExposure = positions
      .filter((p) => p.side === PositionSide.Short)
      .reduce((sum: number, p) => sum + p.notional, 0);

    const netExposure = longExposure - shortExposure;
    const totalExposure = longExposure + shortExposure;
    const leverage = combinedBalance.total > 0 ? totalExposure / combinedBalance.total : 0;

    return {
      longExposure,
      shortExposure,
      netExposure,
      totalExposure,
      leverage,
      positionCount: positions.length,
      orderCount: orders.length,
    };
  }, [positions, orders, combinedBalance]);

  // Position summary by exchange
  const positionsByExchange = useMemo(() => {
    if (!positions || positions.length === 0) return {};

    return positions.reduce((acc: any, pos: DisplayedPosition) => {
      const exchange = pos.account.split(':')[0];
      if (!acc[exchange]) {
        acc[exchange] = {
          count: 0,
          notional: 0,
          pnl: 0,
          long: 0,
          short: 0,
        };
      }

      acc[exchange].count += 1;
      acc[exchange].notional += pos.notional || 0;
      acc[exchange].pnl += pos.unrealizedPnl || 0;

      if (pos.side === PositionSide.Long) {
        acc[exchange].long += 1;
      } else {
        acc[exchange].short += 1;
      }

      return acc;
    }, {});
  }, [positions]);

  // Top positions by PnL
  const topPositions = useMemo(() => {
    return [...positions].sort((a, b) => (b.unrealizedPnl || 0) - (a.unrealizedPnl || 0)).slice(0, 5);
  }, [positions]);

  const exchangeColumns = [
    {
      title: 'Exchange',
      dataIndex: 'exchange',
      key: 'exchange',
    },
    {
      title: 'Positions',
      dataIndex: 'count',
      key: 'count',
      render: (count: number, record: any) => (
        <span>
          {count}{' '}
          <small>
            ({record.long}L / {record.short}S)
          </small>
        </span>
      ),
    },
    {
      title: 'Notional',
      dataIndex: 'notional',
      key: 'notional',
      render: (val: number) => formatCurrency(val),
    },
    {
      title: 'Unrealized PnL',
      dataIndex: 'pnl',
      key: 'pnl',
      render: (val: number) => <ColoredNumber value={val} children={formatCurrency(val)} />,
    },
  ];

  const positionColumns = [
    {
      title: 'Symbol',
      dataIndex: 'symbol',
      key: 'symbol',
      render: (symbol: string, record: DisplayedPosition) => (
        <span>
          <Tag color={record.side === PositionSide.Long ? 'green' : 'red'}>
            {record.side === PositionSide.Long ? 'L' : 'S'}
          </Tag>
          {symbol}
        </span>
      ),
    },
    {
      title: 'Size',
      dataIndex: 'contracts',
      key: 'contracts',
      render: (val: number) => utils.formatNumber(val),
    },
    {
      title: 'PnL',
      dataIndex: 'unrealizedPnl',
      key: 'pnl',
      render: (val: number, record: DisplayedPosition) => (
        <ColoredNumber
          value={val}
          children={
            <>
              <div>{formatCurrency(val)}</div>
              <small>{utils.formatPercent((val / (record.notional || 1)) * (record.leverage || 1))}</small>
            </>
          }
        />
      ),
    },
  ];

  return (
    <div style={{ padding: 'var(--spacing-base)' }}>
      {/* Portfolio Summary */}
      <Row gutter={[16, 16]}>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total Equity"
              value={combinedBalance.total + combinedBalance.upnl}
              precision={2}
              prefix="$"
            />
            <Progress
              percent={metrics.leverage * 10}
              strokeColor={utils.getLeverageColor(metrics.leverage, theme)}
              format={() => \`\${metrics.leverage.toFixed(1)}x\`}
            />
          </Card>
        </Col>

        <Col span={6}>
          <Card>
            <Statistic
              title="Unrealized PnL"
              value={combinedBalance.upnl}
              precision={2}
              prefix="$"
              valueStyle={{
                color: combinedBalance.upnl >= 0 ? '#3f8600' : '#cf1322',
              }}
            />
          </Card>
        </Col>

        <Col span={6}>
          <Card>
            <Statistic
              title="Net Exposure"
              value={metrics.netExposure}
              precision={0}
              prefix="$"
              suffix={
                <Tag color={metrics.netExposure > 0 ? 'green' : 'red'}>
                  {metrics.netExposure > 0 ? 'LONG' : 'SHORT'}
                </Tag>
              }
            />
          </Card>
        </Col>

        <Col span={6}>
          <Card>
            <Statistic
              title="Active Positions"
              value={metrics.positionCount}
              suffix={<small style={{ marginLeft: 'var(--spacing-sm)' }}>{metrics.orderCount} orders</small>}
            />
          </Card>
        </Col>
      </Row>

      <Divider />

      {/* Exposure Breakdown */}
      <Row gutter={[16, 16]}>
        <Col span={12}>
          <Space direction="vertical" style={{ width: '100%' }}>
            <div style={{ fontSize: 'var(--font-size-body)', fontWeight: 'var(--font-weight-medium)' }}>Exposure by Direction</div>
            <Row gutter={16}>
              <Col span={12}>
                <Statistic
                  title="Long"
                  value={metrics.longExposure}
                  precision={0}
                  prefix="$"
                  valueStyle={{ color: '#52c41a' }}
                />
              </Col>
              <Col span={12}>
                <Statistic
                  title="Short"
                  value={metrics.shortExposure}
                  precision={0}
                  prefix="$"
                  valueStyle={{ color: '#f5222d' }}
                />
              </Col>
            </Row>
            <Progress
              percent={(metrics.longExposure / metrics.totalExposure) * 100}
              success={{ percent: 0 }}
              strokeColor="#52c41a"
              trailColor="#f5222d"
              showInfo={false}
              style={{ marginTop: 'var(--spacing-base)' }}
            />
          </Space>
        </Col>

        <Col span={12}>
          <Space orientation="vertical" style={{ width: '100%' }}>
            <div style={{ fontSize: 'var(--font-size-body)', fontWeight: 'var(--font-weight-medium)' }}>Positions by Exchange</div>
            <Table
              dataSource={Object.entries(positionsByExchange || {}).map(([exchange, data]: [string, any]) => ({
                exchange,
                ...data,
              }))}
              columns={exchangeColumns}
              pagination={false}
              size="small"
              rowKey="exchange"
              scroll={{ x: 'max-content' }}
            />
          </Space>
        </Col>
      </Row>

      {/* Top Positions */}
      <Space orientation="vertical" style={{ width: '100%', marginTop: 'var(--spacing-base)' }}>
        <div style={{ fontSize: 'var(--font-size-h3)', fontWeight: 'var(--font-weight-medium)' }}>Top Positions by PnL</div>
        <Table
          dataSource={topPositions}
          columns={positionColumns}
          pagination={false}
          size="small"
          rowKey={(record: DisplayedPosition): string => \`\${record.account}-\${record.symbol}-\${record.side}\`}
          scroll={{ x: 'max-content' }}
        />
      </Space>
    </div>
  );
};

Component;`,c=`// Position Monitor with Stop Loss Protection
import { DisplayedPosition } from "api-types";
const { ui, hooks, utils, components, constants, orders, toast } = api;
const { useMemo } = React;
const { Table, Tag, Card, Row, Col, Statistic, Space, Button } = ui;
const { ColoredNumber } = components;
const { PositionSide, OrderSide, OrderStopTriggerType } = constants;

const Component = () => {
  const [activeSymbol] = hooks.useActiveSymbol();
  const [activeAccount] = hooks.useActiveAccount();
  const positions = hooks.usePositions({
    account: activeAccount,
    symbol: activeSymbol,
  });
  const theme = hooks.useTheme();
  const ticker = hooks.useTicker(activeSymbol, activeAccount);

  const stats = useMemo(() => {
    const totalPnl = positions.reduce((sum: number, p) => sum + (p.unrealizedPnl || 0), 0);
    const totalNotional = positions.reduce((sum: number, p) => sum + (p.notional || 0), 0);
    const longPositions = positions.filter((p) => p.side === PositionSide.Long).length;
    const shortPositions = positions.filter((p) => p.side === PositionSide.Short).length;

    return { totalPnl, totalNotional, longPositions, shortPositions };
  }, [positions]);

  const columns = [
    {
      title: 'Symbol',
      dataIndex: 'symbol',
      key: 'symbol',
      render: (symbol: string, record: DisplayedPosition) => (
        <Space>
          <Tag color={record.side === api.constants.PositionSide.Long ? 'green' : 'red'}>
            {record.side === api.constants.PositionSide.Long ? 'LONG' : 'SHORT'}
          </Tag>
          <strong>{symbol}</strong>
        </Space>
      ),
    },
    {
      title: 'Size',
      dataIndex: 'contracts',
      key: 'contracts',
      render: (contracts: number, record: DisplayedPosition) => (
        <div>
          <div>{utils.formatNumber(contracts)}</div>
          <small style={{ opacity: 0.6 }}>{utils.formatCurrency(record.notional)}</small>
        </div>
      ),
    },
    {
      title: 'Entry / Mark',
      key: 'prices',
      render: (_: any, record: DisplayedPosition) => {
        const last = record.ticker?.last || api.utils.getTicker(record.symbol, record.account)?.last || 0;
        return (
          <div>
            <div>{utils.formatNumber(record.entryPrice)}</div>
            <div style={{ color: last > record.entryPrice ? '#52c41a' : '#f5222d' }}>{utils.formatNumber(last)}</div>
          </div>
        );
      },
    },
    {
      title: 'PnL',
      dataIndex: 'unrealizedPnl',
      key: 'pnl',
      render: (pnl: number, record: DisplayedPosition) => (
        <ColoredNumber
          value={pnl}
          children={
            <>
              <div>{utils.formatCurrency(pnl)}</div>
              <small>{utils.formatPercent((pnl / (record.notional || 1)) * (record.leverage || 1))}</small>
            </>
          }
        />
      ),
    },
    {
      title: 'Leverage',
      dataIndex: 'leverage',
      key: 'leverage',
      render: (leverage: number) => <Tag color={utils.getLeverageColor(leverage, theme)}>{leverage?.toFixed(1)}x</Tag>,
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: any, record: DisplayedPosition) => (
        <Space>
          <Button
            size="small"
            danger
            onClick={async () => {
              // Place stop loss 2% below/above entry price
              const stopPercent = 2;

              // Use position entry price, fallback to ticker if not available
              let basePrice = record.entryPrice;
              if (!basePrice) {
                const ticker = utils.getTicker(record.symbol, activeAccount);
                if (!ticker?.last) {
                  toast.error('No price data available');
                  return;
                }
                basePrice = ticker.last;
              }

              // Calculate stop price based on position side
              let stopPrice = basePrice;
              if (record.side === PositionSide.Long) {
                stopPrice = basePrice * (1 - stopPercent / 100);
              } else {
                stopPrice = basePrice * (1 + stopPercent / 100);
              }

              // Round to market precision
              const market = utils.getMarket(record.symbol, activeAccount);
              if (market?.precision?.price) {
                stopPrice = utils.math.adjust(stopPrice, market.precision.price);
              }

              // Determine order side (opposite of position)
              const orderSide = record.side === PositionSide.Long ? OrderSide.Sell : OrderSide.Buy;

              // Place stop loss order
              // Note: All stop orders are reduce-only and market orders
              try {
                await orders.placeStopLossOrder(record.symbol, activeAccount, orderSide, {
                  price: stopPrice,
                  amount: Math.abs(record.contracts),
                  triggerType: OrderStopTriggerType.MarkPrice,
                });
                toast.success(\`Stop loss set at $\${stopPrice.toFixed(2)} (\${stopPercent}% from entry)\`);
              } catch (error) {
                console.error('Failed to place stop loss:', error);
                toast.error(error instanceof Error ? error.message : 'Failed to place stop loss');
              }
            }}
          >
            Set Stop Loss
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 'var(--spacing-base)' }}>
      <Row gutter={16} style={{ marginBottom: 'var(--spacing-base)' }}>
        <Col span={6}>
          <Card>
            <Statistic
              title="Total PnL"
              value={stats.totalPnl}
              precision={2}
              prefix="$"
              valueStyle={{
                color: stats.totalPnl >= 0 ? '#3f8600' : '#cf1322',
              }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="Total Notional" value={stats.totalNotional} precision={2} prefix="$" />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="Long Positions" value={stats.longPositions} valueStyle={{ color: '#52c41a' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card>
            <Statistic title="Short Positions" value={stats.shortPositions} valueStyle={{ color: '#f5222d' }} />
          </Card>
        </Col>
      </Row>

      <Space orientation="vertical" style={{ width: '100%' }}>
        <div style={{ fontSize: 'var(--font-size-h3)', fontWeight: 'var(--font-weight-medium)' }}>
          Positions ({positions.length})
        </div>
        <Table
          dataSource={positions}
          columns={columns}
          rowKey={(record: DisplayedPosition): string => \`\${record.account}-\${record.symbol}-\${record.side}\`}
          pagination={false}
          scroll={{ x: 'max-content', y: 400 }}
          size="small"
        />
      </Space>
    </div>
  );
};

Component;`,l=`// Quick Start Template
import { PositionSide } from "api-types";
const { ui, hooks, utils, components, constants } = api;
const { Card, Table, Tag, Space, Statistic } = ui;
const { ColoredNumber } = components;

const Component = () => {
  const [activeAccount] = hooks.useActiveAccount();
  const positions = hooks.usePositions({ account: activeAccount });
  const balance = hooks.useBalance(activeAccount);

  return (
    <div style={{ padding: 'var(--spacing-base)' }}>
      <Space orientation="vertical" style={{ width: '100%' }} size="large">
        <Card>
          <Space>
            <Statistic title="Balance" value={balance.total} precision={2} prefix="$" />
            <Statistic title="Free" value={balance.free} precision={2} prefix="$" />
            <Statistic
              title="P&L"
              value={balance.upnl}
              precision={2}
              prefix="$"
              valueStyle={{ color: balance.upnl >= 0 ? '#3f8600' : '#cf1322' }}
            />
          </Space>
        </Card>

        <Space orientation="vertical" style={{ width: '100%' }}>
          <div style={{ fontSize: 'var(--font-size-h3)', fontWeight: 'var(--font-weight-medium)' }}>Positions</div>
          {positions.length === 0 ? (
            <div>No open positions</div>
          ) : (
            <Table
              dataSource={positions}
              columns={[
                { title: 'Symbol', dataIndex: 'symbol', key: 'symbol' },
                {
                  title: 'Side',
                  dataIndex: 'side',
                  key: 'side',
                  render: (side: PositionSide) => (
                    <Tag color={side === constants.PositionSide.Long ? 'green' : 'red'}>{side.toUpperCase()}</Tag>
                  ),
                },
                {
                  title: 'Size',
                  dataIndex: 'contracts',
                  key: 'contracts',
                  render: (val: number) => utils.formatNumber(val),
                },
                {
                  title: 'PnL',
                  dataIndex: 'unrealizedPnl',
                  key: 'pnl',
                  render: (pnl: number) => <ColoredNumber value={pnl} children={utils.formatCurrency(pnl)} />,
                },
              ]}
              rowKey="id"
              pagination={false}
              scroll={{ x: 'max-content' }}
              size="small"
            />
          )}
        </Space>
      </Space>
    </div>
  );
};

Component;`,d=`// Quick Trade Panel
const { ui, hooks, utils, orders, toast, constants } = api;
const { useState, useEffect, useCallback } = React;
const { Button, Input, Space, Row, Col, Tag, Divider, Radio, Statistic } = ui;
const { OrderSide, OrderTimeInForce } = constants;

const Component = () => {
  const [activeSymbol] = hooks.useActiveSymbol();
  const [activeAccount] = hooks.useActiveAccount();
  const market = hooks.useMarket(activeSymbol, activeAccount);
  const ticker = hooks.useTicker();
  const balance = hooks.useBalance();
  const positions = hooks.usePositions({ symbol: activeSymbol, account: activeAccount });

  // Order state
  const [side, setSide] = useState(OrderSide.Buy);
  const [size, setSize] = useState(0.001);
  const [price, setPrice] = useState(0);
  const [orderType, setOrderType] = useState('limit');
  const [postOnly, setPostOnly] = useState(false);
  const [reduceOnly, setReduceOnly] = useState(false);

  // Bracket order states for stop loss and take profit
  const [enableStopLoss, setEnableStopLoss] = useState(false);
  const [stopLossPercent, setStopLossPercent] = useState(2); // 2% default
  const [enableTakeProfit, setEnableTakeProfit] = useState(false);
  const [takeProfitPercent, setTakeProfitPercent] = useState(5); // 5% default

  // Handler for PriceInput that handles null values
  const handlePriceChange = useCallback((newPrice: number | null) => {
    if (newPrice !== null) {
      setPrice(newPrice);
    }
  }, []);

  const handleNumericInput = (setter: (value: number) => void) => (e: any) => {
    const value = Number(e.target.value);
    if (Number.isFinite(value)) setter(value);
  };

  // Update price when ticker changes
  useEffect(() => {
    if (ticker && price === 0) {
      const nearTouchPrice = utils.getNearTouchPrice(side, ticker);
      if (nearTouchPrice !== undefined && nearTouchPrice > 0) {
        setPrice(nearTouchPrice);
      }
    }
  }, [ticker, side, price]);

  const currentPosition = positions.find((p) => p.symbol === activeSymbol);

  const handlePlaceOrder = async () => {
    if (!activeSymbol || !activeAccount) {
      toast.error('Please select a symbol and account');
      return;
    }

    try {
      // Calculate bracket order prices if enabled
      const orderPrice = orderType === 'market' ? ticker?.last || 0 : price;
      const options: any = {
        amount: size,
        reduceOnly,
      };

      // Add bracket orders (stop loss and take profit) if enabled
      // These create additional orders alongside the main order
      if (enableStopLoss && orderPrice > 0) {
        const stopPrice =
          side === OrderSide.Buy ? orderPrice * (1 - stopLossPercent / 100) : orderPrice * (1 + stopLossPercent / 100);

        // Round to market precision
        if (market?.precision?.price) {
          options.stopLoss = utils.math.adjust(stopPrice, market.precision.price);
        } else {
          options.stopLoss = stopPrice;
        }
      }

      if (enableTakeProfit && orderPrice > 0) {
        const tpPrice =
          side === OrderSide.Buy
            ? orderPrice * (1 + takeProfitPercent / 100)
            : orderPrice * (1 - takeProfitPercent / 100);

        // Round to market precision
        if (market?.precision?.price) {
          options.takeProfit = utils.math.adjust(tpPrice, market.precision.price);
        } else {
          options.takeProfit = tpPrice;
        }
      }

      if (orderType === 'market') {
        await orders.placeMarketOrder(activeSymbol, activeAccount, side, options);
      } else {
        options.price = price;
        options.timeInForce = postOnly ? OrderTimeInForce.PostOnly : OrderTimeInForce.GoodTillCancel;
        await orders.placeLimitOrder(activeSymbol, activeAccount, side, options);
      }

      let message = \`Order placed: \${side} \${size} @ \${orderType === 'market' ? 'Market' : price}\`;
      if (enableStopLoss) message += \` | SL: $\${options.stopLoss?.toFixed(2)}\`;
      if (enableTakeProfit) message += \` | TP: $\${options.takeProfit?.toFixed(2)}\`;
      toast.success(message);
    } catch (error) {
      toast.error(\`Error: \${error instanceof Error ? error.message : String(error)}\`);
    }
  };

  const handleClosePosition = async () => {
    if (currentPosition) {
      try {
        await orders.closePosition(currentPosition);
        toast.success('Position closed');
      } catch (error) {
        console.error('Failed to close position:', error);
        toast.error(\`Failed to close: \${error instanceof Error ? error.message : 'Unknown error'}\`);
      }
    }
  };

  const handleOffsetOrder = async (offsetBps: number) => {
    if (!activeSymbol || !activeAccount || !ticker) {
      toast.error('Please select a symbol and account');
      return;
    }

    const mid = utils.getBBOMid?.(ticker) ?? ((ticker.bid || ticker.last || 0) + (ticker.ask || ticker.last || 0)) / 2;
    if (!mid) {
      toast.error('Ticker price is not available');
      return;
    }

    const direction = side === OrderSide.Buy ? -1 : 1;
    const offsetPrice = mid * (1 + direction * (offsetBps / 10_000));
    const roundedPrice = market?.precision?.price ? utils.math.adjust(offsetPrice, market.precision.price) : offsetPrice;

    try {
      await orders.placeLimitOrder(activeSymbol, activeAccount, side, {
        amount: size,
        price: roundedPrice,
        reduceOnly,
        timeInForce: postOnly ? OrderTimeInForce.PostOnly : OrderTimeInForce.GoodTillCancel,
      });
      toast.success(\`Offset order placed: \${side} \${size} @ \${utils.formatNumber(roundedPrice)}\`);
    } catch (error) {
      toast.error(\`Error: \${error instanceof Error ? error.message : String(error)}\`);
    }
  };

  return (
    <div className={styles.container}>
      <Space orientation="vertical" className={styles.fullWidth} size="large">
        {/* Market Info */}
        <Row gutter={16}>
          <Col span={6}>
            <Statistic title="Last Price" value={ticker?.last || 0} precision={market?.precision?.price || 2} />
          </Col>
          <Col span={6}>
            <Statistic
              title="24h Change"
              value={ticker?.percentage || 0}
              suffix="%"
              precision={2}
              className={ticker && (ticker.percentage ?? 0) >= 0 ? styles.changePositive : styles.changeNegative}
            />
          </Col>
          <Col span={6}>
            <Statistic
              title="Bid"
              value={ticker?.bid || 0}
              precision={market?.precision?.price || 2}
              className={styles.bidColor}
            />
          </Col>
          <Col span={6}>
            <Statistic
              title="Ask"
              value={ticker?.ask || 0}
              precision={market?.precision?.price || 2}
              className={styles.askColor}
            />
          </Col>
        </Row>

        <Divider />

        {/* Position Info */}
        {currentPosition && (
          <>
            <div
              className={\`\${styles.positionCard} \${currentPosition.side === api.constants.PositionSide.Long ? styles.positionCardLong : styles.positionCardShort}\`}
            >
              <Row gutter={16} align="middle">
                <Col span={6}>
                  <Tag color={currentPosition.side === api.constants.PositionSide.Long ? 'green' : 'red'}>
                    {currentPosition.side.toUpperCase()} {currentPosition.contracts}
                  </Tag>
                </Col>
                <Col span={6}>Entry: {utils.formatNumber(currentPosition.entryPrice)}</Col>
                <Col span={6}>
                  PnL:{' '}
                  <strong className={currentPosition.unrealizedPnl >= 0 ? styles.pnlPositive : styles.pnlNegative}>
                    {utils.formatCurrency(currentPosition.unrealizedPnl)}
                  </strong>
                </Col>
                <Col span={6}>
                  <Button size="small" danger onClick={handleClosePosition}>
                    Close Position
                  </Button>
                </Col>
              </Row>
            </div>
            <Divider />
          </>
        )}

        {/* Order Type & Side */}
        <Row gutter={16}>
          <Col span={12}>
            <div className={styles.label}>Side:</div>
            <Radio.Group value={side} onChange={(e: any) => setSide(e.target.value)} className={styles.fullWidth}>
              <Radio.Button value={OrderSide.Buy} className={styles.halfWidth}>
                BUY
              </Radio.Button>
              <Radio.Button value={OrderSide.Sell} className={styles.halfWidth}>
                SELL
              </Radio.Button>
            </Radio.Group>
          </Col>
          <Col span={12}>
            <div className={styles.label}>Type:</div>
            <Radio.Group
              value={orderType}
              onChange={(e: any) => setOrderType(e.target.value)}
              className={styles.fullWidth}
            >
              <Radio.Button value="limit" className={styles.halfWidth}>
                Limit
              </Radio.Button>
              <Radio.Button value="market" className={styles.halfWidth}>
                Market
              </Radio.Button>
            </Radio.Group>
          </Col>
        </Row>

        {/* Size Input */}
        <div>
          <div className={styles.label}>
            Size:
            <span className={styles.balanceLabel}>Balance: {utils.formatCurrency(balance.free)}</span>
          </div>
          <Space className={styles.fullWidth}>
            {[0.001, 0.01, 0.1, 1].map((preset) => (
              <Button key={preset} size="small" onClick={() => setSize(preset)}>
                {preset}
              </Button>
            ))}
          </Space>
          <Input
            type="number"
            value={size}
            onChange={handleNumericInput(setSize)}
            min={0}
            step={market?.precision?.amount || 0.001}
            size="small"
          />
        </div>

        {/* Price Input (for limit orders) */}
        {orderType === 'limit' && (
          <div>
            <div className={styles.label}>Price:</div>
            <Input
              type="number"
              value={price}
              onChange={(e: any) => handlePriceChange(Number(e.target.value))}
              min={0}
              step={market?.precision?.price || 0.01}
              size="small"
            />
          </div>
        )}

        {/* Order Options */}
        <Space>
          <label>
            <input
              type="checkbox"
              checked={postOnly}
              onChange={(e) => setPostOnly(e.target.checked)}
              className={styles.checkboxMargin}
            />
            Post Only
          </label>
          <label>
            <input
              type="checkbox"
              checked={reduceOnly}
              onChange={(e) => setReduceOnly(e.target.checked)}
              className={styles.checkboxMargin}
            />
            Reduce Only
          </label>
        </Space>

        {/* Bracket Order Options - Stop Loss and Take Profit */}
        <div className={styles.bracketOrdersSection}>
          <div className={styles.bracketOrdersTitle}>Bracket Orders (Optional):</div>
          <Row gutter={16}>
            <Col span={12}>
              <Space orientation="vertical" className={styles.fullWidth}>
                <label>
                  <input
                    type="checkbox"
                    checked={enableStopLoss}
                    onChange={(e) => setEnableStopLoss(e.target.checked)}
                    className={styles.checkboxMargin}
                  />
                  Stop Loss ({stopLossPercent}%)
                </label>
                {enableStopLoss && (
                  <Input
                    type="number"
                    value={stopLossPercent}
                    onChange={(e: any) => setStopLossPercent(Number(e.target.value))}
                    min={0.1}
                    max={50}
                    step={0.5}
                    suffix="%"
                    size="small"
                  />
                )}
              </Space>
            </Col>
            <Col span={12}>
              <Space orientation="vertical" className={styles.fullWidth}>
                <label>
                  <input
                    type="checkbox"
                    checked={enableTakeProfit}
                    onChange={(e) => setEnableTakeProfit(e.target.checked)}
                    className={styles.checkboxMargin}
                  />
                  Take Profit ({takeProfitPercent}%)
                </label>
                {enableTakeProfit && (
                  <Input
                    type="number"
                    value={takeProfitPercent}
                    onChange={(e: any) => setTakeProfitPercent(Number(e.target.value))}
                    min={0.1}
                    max={100}
                    step={1}
                    suffix="%"
                    size="small"
                  />
                )}
              </Space>
            </Col>
          </Row>
          {(enableStopLoss || enableTakeProfit) && (
            <div className={styles.bracketOrdersHint}>Bracket orders will be placed alongside your main order</div>
          )}
        </div>

        {/* Quick Offset Buttons */}
        <div>
          <div className={styles.label}>Quick Orders (Offset from mid):</div>
          <Row gutter={8}>
            {[1, 2, 5, 10].map((offset) => (
              <Col span={6} key={offset}>
                <Button size="small" block onClick={() => handleOffsetOrder(offset)}>
                  {offset} bps
                </Button>
              </Col>
            ))}
          </Row>
        </div>

        {/* Place Order Button */}
        <Button
          type="primary"
          size="large"
          block
          onClick={handlePlaceOrder}
          className={side === OrderSide.Buy ? styles.buyButton : styles.sellButton}
        >
          {side} {size} {market?.base || 'UNITS'} @ {orderType === 'market' ? 'Market' : utils.formatNumber(price)}
        </Button>
      </Space>
    </div>
  );
};

Component;`;e.s(["MODULE_TEMPLATES",0,{basic:{name:"Basic Template",description:"Simple template with essential hooks and components",code:i},simple:{name:"Simple Example",description:"Minimal example showing basic structure",code:t},quickStart:{name:"Quick Start",description:"Get started quickly with common patterns",code:l},positions:{name:"Position Monitor",description:"Monitor open positions with PnL tracking",code:c},orderbook:{name:"Orderbook Viewer",description:"Display orderbook with depth visualization",code:a},quickTrade:{name:"Quick Trade Panel",description:"Professional trading interface with quick order placement",code:d},positionMonitor:{name:"Advanced Position Monitor",description:"Comprehensive position tracking with advanced metrics",code:s},multiAccount:{name:"Multi-Account Dashboard",description:"Monitor positions and balances across multiple accounts",code:r},portfolioOverview:{name:"Portfolio Overview",description:"Comprehensive portfolio dashboard with multi-account support",code:n},typedGlobalExample:{name:"Typed Global Example",description:"Demonstrates TypeScript support for global module exports",code:o}}],697040)}]);

//# debugId=09a96bb6-4dab-d90e-3639-c476535f1f17