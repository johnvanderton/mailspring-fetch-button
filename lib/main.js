const { React, ComponentRegistry, WorkspaceStore, isRTL } = require('mailspring-exports');

const BUSY_MS = 3000;

class FetchAllButton extends React.Component {
  static displayName = 'FetchAllButton';

  constructor(props) {
    super(props);
    this.state = { busy: false };
  }

  componentWillUnmount() {
    clearTimeout(this._timer);
  }

  _onClick = () => {
    if (this.state.busy) return;
    // Même action que « Sync New Mail Now » (F5) : réveille la synchro de chaque compte.
    AppEnv.mailsyncBridge.sendSyncMailNow();
    this.setState({ busy: true });
    this._timer = setTimeout(() => this.setState({ busy: false }), BUSY_MS);
  };

  render() {
    const h = React.createElement;
    const label = 'Relever tous les comptes';
    const icon = h(
      'svg',
      {
        width: 16,
        height: 16,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 2,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
      },
      h('path', { d: 'M20 11a8 8 0 0 0-14.3-4.9L4 8' }),
      h('path', { d: 'M4 3v5h5' }),
      h('path', { d: 'M4 13a8 8 0 0 0 14.3 4.9L20 16' }),
      h('path', { d: 'M20 21v-5h-5' })
    );
    return h(
      'button',
      {
        type: 'button',
        className: 'btn btn-toolbar item-fetch-all' + (this.state.busy ? ' busy' : ''),
        title: label,
        'aria-label': label,
        'aria-busy': this.state.busy,
        onClick: this._onClick,
      },
      icon
    );
  }
}

exports.activate = () => {
  // Seule la fenêtre principale pilote les processus de synchronisation.
  if (!AppEnv.isMainWindow()) return;
  // Même emplacement que le menu burger : en haut à droite (à gauche en écriture RTL).
  const side = isRTL ? 'Left' : 'Right';
  ComponentRegistry.register(FetchAllButton, {
    location: WorkspaceStore.Sheet.Global.Toolbar[side],
  });
};

exports.deactivate = () => {
  if (!AppEnv.isMainWindow()) return;
  ComponentRegistry.unregister(FetchAllButton);
};
