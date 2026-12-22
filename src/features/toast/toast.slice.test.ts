import {
  initialToastState,
  showError,
  showSuccess,
  toastDismissed,
  toastReducer,
} from './toast.slice';

describe('toast slice', () => {
  it('adds a toast with a unique id', () => {
    const state = toastReducer(initialToastState, showSuccess('users.toast.created'));
    expect(state.items).toHaveLength(1);
    expect(state.items[0]).toMatchObject({ tone: 'success', messageKey: 'users.toast.created' });
    expect(state.items[0].id).toBeTruthy();
  });

  it('keeps only the latest four toasts', () => {
    let state = initialToastState;
    for (let index = 0; index < 6; index += 1) {
      state = toastReducer(state, showSuccess(`key.${index}`));
    }
    expect(state.items.map((toast) => toast.messageKey)).toEqual([
      'key.2',
      'key.3',
      'key.4',
      'key.5',
    ]);
  });

  it('removes a dismissed toast', () => {
    const error = {
      code: 'FORBIDDEN',
      message: 'No',
      status: 403,
      requestId: null,
      fieldErrors: [],
    };
    const shown = toastReducer(initialToastState, showError(error));
    const state = toastReducer(shown, toastDismissed(shown.items[0].id));
    expect(state.items).toEqual([]);
  });
});
