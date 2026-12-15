import React from "react";
import { createRoot } from "react-dom/client";
import { createThirdwebClient } from "thirdweb";
import { ConnectButton, ThirdwebProvider } from "thirdweb/react";
import { inAppWallet, createWallet } from "thirdweb/wallets";

const client = createThirdwebClient({ clientId: THIRDWEB_CLIENT_ID });
const wallets = [
  inAppWallet({ auth: { options: ["google", "email"] } }),
  createWallet("io.metamask"),
  createWallet("com.coinbase.wallet"),
  createWallet("walletConnect"),
];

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
  </ThirdwebProvider>
);
