import React from "react";
import { createRoot } from "react-dom/client";
import { createThirdwebClient } from "thirdweb";
import { ConnectButton, ThirdwebProvider, useActiveAccount } from "thirdweb/react";
import { inAppWallet, createWallet } from "thirdweb/wallets";

const client = createThirdwebClient({ clientId: THIRDWEB_CLIENT_ID });
const wallets = [
  inAppWallet({ auth: { options: ["google", "email"] } }),
  createWallet("io.metamask"),
  createWallet("com.coinbase.wallet"),
  createWallet("walletConnect"),
];

function PlayerName() {
  const address = useActiveAccount()?.address;
  React.useEffect(() => {
    document.getElementById("player-name").textContent = address
      ? address.slice(0, 6) + "…" + address.slice(-4)
      : "Guest Player";
  }, [address]);
  return null;
}

createRoot(document.getElementById("player-account")).render(
  <ThirdwebProvider>
    <PlayerName />
    <ConnectButton
      client={client}
      wallets={wallets}
      connectModal={{ title: "Sign in to Happy Honu", size: "compact" }}
      connectButton={{
        label: "Sign in or connect a wallet",
        className: "wallet-button",
      }}
      detailsButton={{ className: "wallet-button" }}
    />
  </ThirdwebProvider>
);
