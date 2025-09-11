import { TickMath, encodeSqrtRatioX96 } from "@uniswap/v3-sdk";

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
