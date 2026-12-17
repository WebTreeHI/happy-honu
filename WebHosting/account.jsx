import React from "react";
import ScoreSync from "./ScoreSync.jsx";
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
  const account = useActiveAccount();
  const address = account?.address;
  React.useEffect(() => {
    window.honuConnected = Boolean(address);
    document.getElementById("player-name").textContent = address
      ? address.slice(0, 6) + "…" + address.slice(-4)
      : "Guest Player";
  }, [address]);
  return address && SCORE_SYNC ? <ScoreSync key={address} account={account} /> : null;
}

createRoot(document.getElementById("player-account")).render(
  <ThirdwebProvider>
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
    <PlayerName />
  </ThirdwebProvider>
);
