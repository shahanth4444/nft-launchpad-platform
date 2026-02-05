'use client';

import { ConnectButton } from '@rainbow-me/rainbowkit';

export default function WalletConnect() {
    return (
        <div className="wallet-connect">
            <ConnectButton.Custom>
                {({
                    account,
                    chain,
                    openAccountModal,
                    openChainModal,
                    openConnectModal,
                    authenticationStatus,
                    mounted,
                }) => {
                    const ready = mounted && authenticationStatus !== 'loading';
                    const connected =
                        ready &&
                        account &&
                        chain &&
                        (!authenticationStatus ||
                            authenticationStatus === 'authenticated');

                    return (
                        <div
                            {...(!ready && {
                                'aria-hidden': true,
                                style: {
                                    opacity: 0,
                                    pointerEvents: 'none',
                                    userSelect: 'none',
                                },
                            })}
                        >
                            {(() => {
                                if (!connected) {
                                    return (
                                        <button
                                            onClick={openConnectModal}
                                            type="button"
                                            data-testid="connect-wallet-button"
                                            className="connect-button"
                                        >
                                            Connect Wallet
                                        </button>
                                    );
                                }

                                if (chain.unsupported) {
                                    return (
                                        <button onClick={openChainModal} type="button" className="error-button">
                                            Wrong network
                                        </button>
                                    );
                                }

                                return (
                                    <div className="connected-wallet">
                                        <button
                                            onClick={openChainModal}
                                            type="button"
                                            className="chain-button"
                                        >
                                            {chain.hasIcon && chain.iconUrl && (
                                                <img
                                                    alt={chain.name ?? 'Chain icon'}
                                                    src={chain.iconUrl}
                                                    style={{ width: 20, height: 20 }}
                                                />
                                            )}
                                            {chain.name}
                                        </button>

                                        <button
                                            onClick={openAccountModal}
                                            type="button"
                                            className="account-button"
                                        >
                                            <span data-testid="connected-address">
                                                {account.displayName}
                                            </span>
                                        </button>
                                    </div>
                                );
                            })()}
                        </div>
                    );
                }}
            </ConnectButton.Custom>
        </div>
    );
}
