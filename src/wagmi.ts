import { cookieStorage, createConfig, createStorage, http } from "wagmi";
import { mainnet, sepolia, hardhat } from "wagmi/chains";
import { baseAccount, injected, walletConnect } from "wagmi/connectors";

// 将配置移到模块顶层，只初始化一次
const config = createConfig({
  chains: [mainnet, sepolia, hardhat],
  connectors: [
    injected(),
    baseAccount(),
    walletConnect({ projectId: process.env.NEXT_PUBLIC_WC_PROJECT_ID! }),
  ],
  storage: createStorage({
    storage: cookieStorage,
  }),
  ssr: true,
  transports: {
    [mainnet.id]: http(),
    [sepolia.id]: http(),
    [hardhat.id]: http("http://127.0.0.1:8545"),
  },
});

export function getConfig() {
  return config;
}

declare module "wagmi" {
  interface Register {
    config: typeof config;
  }
}
