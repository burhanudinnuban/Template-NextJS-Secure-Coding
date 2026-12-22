import { configureStore } from '@reduxjs/toolkit';
import { fireEvent, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { Provider } from 'react-redux';
import en from '@/i18n/messages/en.json';
import { rootReducer } from '@/store/root-reducer';
import { ServiceStatusNotice } from './ServiceStatusNotice';
import { serviceDown, serviceNoticeDismissed } from './serviceStatus.slice';

function renderNotice(...actions: Parameters<ReturnType<typeof configureStore>['dispatch']>[0][]) {
  const store = configureStore({ reducer: rootReducer });
  actions.forEach((action) => store.dispatch(action));
  const dispatch = vi.spyOn(store, 'dispatch');
  render(
    <Provider store={store}>
      <NextIntlClientProvider locale="en" messages={en}>
        <ServiceStatusNotice />
      </NextIntlClientProvider>
    </Provider>,
  );
  return { dispatch };
}

describe('ServiceStatusNotice', () => {
  it('renders nothing while the API is reachable', () => {
    renderNotice();
    expect(screen.queryByText('Service temporarily unavailable')).toBeNull();
  });

  it('pops up with a countdown and a "try now" button when the API is down', () => {
    const { dispatch } = renderNotice(serviceDown({ nextRetryAt: Date.now() + 5_000 }));

    expect(screen.getByText('Service temporarily unavailable')).toBeTruthy();
    expect(screen.getByText(/Retrying automatically in [45] seconds/)).toBeTruthy();

    // jsdom has no <dialog> support, so the dialog content counts as hidden.
    fireEvent.click(screen.getByRole('button', { name: 'Try now', hidden: true }));
    expect(dispatch).toHaveBeenCalledWith({ type: 'serviceStatus/serviceRetryRequested' });
  });

  it('shrinks to a status banner once closed', () => {
    renderNotice(serviceDown({ nextRetryAt: Date.now() + 5_000 }), serviceNoticeDismissed());

    expect(screen.queryByText('Service temporarily unavailable')).toBeNull();
    expect(screen.getByRole('status').textContent).toContain('Server unreachable');
  });
});
