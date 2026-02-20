import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import TradingPanel from '../components/TradingPanel';

jest.mock('../hooks/usePolling', () => ({ usePolling: () => ({ data: { pnl24h: 3.32, recentTrades: [{ id: 't1', time: 'now', market: 'BTC', side: 'BUY', size: 10 }] } }) }));

describe('TradingPanel', () => {
  it('renders and flags a trade', async () => {
    global.fetch = jest.fn(() => Promise.resolve({ json: () => Promise.resolve({ ok: true }) }));
    render(<TradingPanel />);
    expect(screen.getByText(/Paper Trading/i)).toBeInTheDocument();
    const btn = screen.getByText(/Flag/i);
    fireEvent.click(btn);
    expect(global.fetch).toHaveBeenCalled();
  });
});
