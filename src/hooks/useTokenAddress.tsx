import { type Token } from "@/utils/common";
import { useChainId } from "wagmi";

export default (token?: Token): `0x${string}` | undefined => {
  const chainId = useChainId();
  return token?.availableChains.find((item) => item.chain.id === chainId)
    ?.contract as `0x${string}` | undefined;
};
