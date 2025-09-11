import { TickMath, encodeSqrtRatioX96 } from "@uniswap/v3-sdk";
import { hardhat, sepolia } from "wagmi/chains";

export const parsePriceToSqrtPriceX96 = (price: number) => {
  return BigInt(encodeSqrtRatioX96(price * 1000000, 1000000).toString());
};

export const getContractAddress = (
  contract:
    | "DebugTokenA"
    | "DebugTokenB"
    | "DebugTokenC"
    | "PoolManager"
    | "SwapRouter"
    | "PositionManager"
): `0x${string}` => {
  const isProd = process.env.NODE_ENV === "development";
  if (contract === "DebugTokenA") {
    return isProd
      ? "0x1f98334EEA98Dec3076fe9cD076B69c97137d418"
      : "0x5FbDB2315678afecb367f032d93F642f64180aa3";
  } else if (contract === "DebugTokenB") {
    return isProd
      ? "0x42794A13Adbda6d59abB199825D324797153Bb11"
      : "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";
  } else if (contract === "DebugTokenC") {
    return isProd
      ? "0x104a48ADBCdF962B0ef9E78ee87FF644ee8d706C"
      : "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0";
  } else if (contract === "PoolManager") {
    return isProd
      ? "0xb1952789eE2d5e3f909aaAa5456ABFabAB316419"
      : "0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9";
  } else if (contract === "SwapRouter") {
    return isProd
      ? "0x5a960fA99c25EB2bbe17f6E12A77Dc4f5f32991a"
      : "0x5FC8d32690cc91D4c39d9d3abcBD16989F875707";
  } else if (contract === "PositionManager") {
    return isProd
      ? "0x2e570209b096a3ff43e5a7f98029fef42876d408"
      : "0x0165878A594ca255338adfa4d48449f69242Eb8F";
  }
  throw new Error("Invalid contract");
};

// 定义代币接口
export interface Token {
  symbol: string;
  name: string;
  icon: string;
  decimal: number;
  availableChains: {
    chain: typeof hardhat | typeof sepolia;
    contract: `0x${string}`;
  }[];
}

const builtInTokens: Record<string, Token> = {
  "0x5FbDB2315678afecb367f032d93F642f64180aa3": {
    icon: "🔷",
    symbol: "DTA",
    decimal: 18,
    name: "DebugTokenA",
    availableChains: [
      {
        chain: hardhat,
        contract: "0x5FbDB2315678afecb367f032d93F642f64180aa3",
      },
    ],
  },
  "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512": {
    icon: "💚",
    symbol: "DTB",
    decimal: 18,
    name: "DebugTokenB",
    availableChains: [
      {
        chain: hardhat,
        contract: "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512",
      },
    ],
  },
  "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0": {
    icon: "🔵",
    symbol: "DTC",
    decimal: 18,
    name: "DebugTokenC",
    availableChains: [
      {
        chain: hardhat,
        contract: "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0",
      },
    ],
  },
  "0x1f98334EEA98Dec3076fe9cD076B69c97137d418": {
    icon: "🔷",
    symbol: "DTA",
    decimal: 18,
    name: "DebugTokenA",
    availableChains: [
      {
        chain: sepolia,
        contract: "0x1f98334EEA98Dec3076fe9cD076B69c97137d418",
      },
    ],
  },
  "0x42794A13Adbda6d59abB199825D324797153Bb11": {
    icon: "💚",
    symbol: "DTB",
    decimal: 18,
    name: "DebugTokenB",
    availableChains: [
      {
        chain: sepolia,
        contract: "0x42794A13Adbda6d59abB199825D324797153Bb11",
      },
    ],
  },
  "0x104a48ADBCdF962B0ef9E78ee87FF644ee8d706C": {
    icon: "🔵",
    symbol: "DTC",
    decimal: 18,
    name: "DebugTokenC",
    availableChains: [
      {
        chain: sepolia,
        contract: "0x104a48ADBCdF962B0ef9E78ee87FF644ee8d706C",
      },
    ],
  },
};

export const getTokenInfo = (address: `0x${string}`): Token => {
  if (builtInTokens[address]) {
    return builtInTokens[address];
  }
  return {
    icon: "?",
    symbol: address.slice(-3).toUpperCase(),
    decimal: 18,
    name: address,
    availableChains: [
      {
        chain: hardhat,
        contract: address,
      },
      {
        chain: sepolia,
        contract: address,
      },
    ],
  };
};

// 把数字转化为大整数，支持 4 位小数
export const parseAmountToBigInt = (amount: number, token?: Token) => {
  return (
    BigInt(Math.floor(amount * 10000)) *
    BigInt(10 ** ((token?.decimal || 18) - 4))
  );
};

// 把大整数转化为数字，支持 4 位小数
export const parseBigIntToAmount = (amount: bigint, token?: Token): number => {
  return (
    Number((amount / BigInt(10 ** ((token?.decimal || 18) - 4))).toString()) /
    10000
  );
};

export const computeSqrtPriceLimitX96 = (
  pools: {
    pool: `0x${string}`;
    token0: `0x${string}`;
    token1: `0x${string}`;
    index: number;
    fee: number;
    feeProtocol: number;
    tickLower: number;
    tickUpper: number;
    tick: number;
    sqrtPriceX96: bigint;
  }[],
  zeroForOne: boolean
): bigint => {
  if (zeroForOne) {
    // 如果是 token0 交换 token1，那么交易完成后价格 token0 变多，价格下降下限
    // 先找到交易池的最小 tick
    const minTick =
      pools.length > 0
        ? Math.min(...pools.map((pool) => pool.tick))
        : TickMath.MIN_TICK;
    // 价格限制为最小 tick - 10000，避免价格过低，在实际项目中应该按照用户设置的滑点来调整
    const limitTick = Math.max(minTick - 10000, TickMath.MIN_TICK);
    return BigInt(TickMath.getSqrtRatioAtTick(limitTick).toString());
  } else {
    // 反之，设置一个最大的价格
    // 先找到交易池的最大 tick
    const maxTick =
      pools.length > 0
        ? Math.max(...pools.map((pool) => pool.tick))
        : TickMath.MAX_TICK;
    // 价格限制为最大 tick + 10000，避免价格过高，在实际项目中应该按照用户设置的滑点来调整
    const limitTick = Math.min(maxTick + 10000, TickMath.MAX_TICK);
    return BigInt(TickMath.getSqrtRatioAtTick(limitTick).toString());
  }
};
