"use client";

import { useAccount, usePublicClient } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useState, useEffect, useMemo } from "react";
import { Card, Input, Button, Typography, Select, message } from "antd";
import { SwapOutlined } from "@ant-design/icons";
import {
  useReadPoolManagerGetPairs,
  useReadIPoolManagerGetAllPools,
  useWriteSwapRouterExactInput,
  useWriteSwapRouterExactOutput,
  useWriteErc20Approve,
  swapRouterAbi,
} from "@/utils/contracts";
import {
  getContractAddress,
  type Token,
  getTokenInfo,
  computeSqrtPriceLimitX96,
  parseAmountToBigInt,
  parseBigIntToAmount,
} from "@/utils/common";
import useTokenAddress from "@/hooks/useTokenAddress";
import Balance from "@/components/Balance";

const { Text } = Typography;
const { Option } = Select;

const SwapPage = () => {
  const { isConnected, address } = useAccount();
  const [loading, setLoading] = useState(false);
  // 用户可以选择的代币
  // const [tokens, setTokens] = useState<Token[]>([]);
  // 用户选择的两个代币
  const [tokenA, setTokenA] = useState<Token>();
  const [tokenB, setTokenB] = useState<Token>();
  // 两个代币的地址
  const tokenAddressA = useTokenAddress(tokenA);
  const tokenAddressB = useTokenAddress(tokenB);
  // 按照地址大小排序
  const [token0, token1] =
    tokenAddressA && tokenAddressB && tokenAddressA < tokenAddressB
      ? [tokenAddressA, tokenAddressB]
      : [tokenAddressB, tokenAddressA];

  // 是否是 token0 来交换 token1
  const zeroForOne = token0 === tokenAddressA;
  //是否是指定输入
  const [isExactInput, setIsExactInput] = useState(true);
  // 两个代币的数量
  const [amountA, setAmountA] = useState(0);
  const [amountB, setAmountB] = useState(0);

  const { data: pairs = [] } = useReadPoolManagerGetPairs({
    address: getContractAddress("PoolManager"),
  });

  //pairs = [
  // { token0: "0xA...", token1: "0xB..." },  // USDC/ETH
  // { token0: "0xA...", token1: "0xC..." },  // USDC/DAI
  // { token0: "0xB...", token1: "0xC..." }   // ETH/DAI
  // 第一步pairs.map((pair) => [pair.token0, pair.token1]);
  // 结果：
  // [
  //   ["0xA...", "0xB..."],
  //   ["0xA...", "0xC..."],
  //   ["0xB...", "0xC..."],
  // ];
  // 第二步：.flat()
  // 结果：将嵌套数组展平为一维数组：
  // ["0xA...", "0xB...", "0xA...", "0xC...", "0xB...", "0xC..."];
  //  USDC     ETH      USDC     DAI      ETH      DAI
  //          ↑ 注意有重复的地址
  // 第三步：Set 的特点：
  // 1. 只存储唯一值2. 自动去除重复元素3. 保持插入顺序
  //new Set(["0xA...", "0xB...", "0xA...", "0xC...", "0xB...", "0xC..."]);
  // 结果：Set { "0xA...", "0xB...", "0xC..." }
  //           USDC      ETH      DAI
  //  第四步：Array.from(...)
  // Set 不是数组，不能直接使用 .map() 等数组方法
  // Array.from() 将 Set 转换为真正的数组
  // Array.from(Set { "0xA...", "0xB...", "0xC..." })
  // 结果：["0xA...", "0xB...", "0xC..."]
  // 第五步：.map(getTokenInfo)
  // 将地址转换为Token对象：
  // 最终结果：
  // [
  //   { address: "0xA...", symbol: "USDC", name: "USD Coin" },
  //   { address: "0xB...", symbol: "ETH", name: "Ethereum" },
  //   { address: "0xC...", symbol: "DAI", name: "Dai Stablecoin" },
  // ];

  // 直接使用 useMemo 计算所有值
  const tokens = useMemo(() => {
    if (pairs.length === 0) return [];

    return Array.from(
      new Set(pairs.map((pair) => [pair.token0, pair.token1]).flat())
    ).map(getTokenInfo);
  }, [pairs]);

  // 使用 useEffect 只在 tokens 变化且当前没有选择时设置默认值
  useEffect(() => {
    if (tokens.length > 0 && !tokenA) {
      setTokenA(tokens[0]);
    }
    if (tokens.length > 1 && !tokenB) {
      setTokenB(tokens[1]);
    }
  }, [tokens]); // 只依赖 tokens

  // 获取所有的交易池
  const { data: pools = [] } = useReadIPoolManagerGetAllPools({
    address: getContractAddress("PoolManager"),
  });

  // 计算交易池的交易顺序
  const swapPools = pools.filter((pool) => {
    return (
      pool.token0 === token0 && pool.token1 === token1 && pool.liquidity > 0
    );
  });
  // 简单处理，按照价格排序，再按照手续费排序，优先在价格低的池子中交易（按照 tick 判断），
  // 如果价格一样，就在手续费低的池子里面交易
  const swapIndexPath: number[] = swapPools
    .sort((a, b) => {
      if (a.tick !== b.tick) {
        if (zeroForOne) {
          // 用户用token0换token1，希望得到更多token1
          //tick(price = 1.0001^tick)大 → price高 → token1数量/token0数量比值大 → 1个token0能换更多token1 → 对用户更有利
          return b.tick > a.tick ? 1 : -1; //tick 从大到小排序
        }
        //用户用token1换token0，希望获得更多的token0
        //tick小 → price低 → token1/token0比值小 → 1个token1能换更多token0 ✓
        return a.tick > b.tick ? 1 : -1;
      }
      return a.fee - b.fee; //手续费从低到高排序
    })
    .map((pool) => pool.index);

  // 计算本次交易的价格限制
  const sqrtPriceLimitX96 = computeSqrtPriceLimitX96(swapPools, zeroForOne);

  const publicClient = usePublicClient();

  const updateAmountBWithAmountA = async (value: number) => {
    if (
      !publicClient ||
      !tokenAddressA ||
      !tokenAddressB ||
      isNaN(value) ||
      value === 0
    ) {
      return;
    }
    if (tokenAddressA === tokenAddressB) {
      message.error("Please select different tokens");
      return;
    }
    try {
      const newAmountB = await publicClient.simulateContract({
        address: getContractAddress("SwapRouter"),
        abi: swapRouterAbi,
        functionName: "quoteExactInput",
        args: [
          {
            tokenIn: tokenAddressA,
            tokenOut: tokenAddressB,
            indexPath: swapIndexPath,
            amountIn: parseAmountToBigInt(value, tokenA),
            sqrtPriceLimitX96: sqrtPriceLimitX96,
          },
        ],
      });
      console.log("newAmountB", newAmountB);
      setAmountB(parseBigIntToAmount(newAmountB.result, tokenB));
      setIsExactInput(true);
    } catch (error: any) {
      message.error(error.message);
    }
  };

  const updateAmountAWithAmountB = async (value: number) => {
    if (
      !publicClient ||
      !tokenAddressA ||
      !tokenAddressB ||
      isNaN(value) ||
      value === 0
    ) {
      return;
    }
    try {
      const newAmountA = await publicClient.simulateContract({
        address: getContractAddress("SwapRouter"),
        abi: swapRouterAbi,
        functionName: "quoteExactOutput",
        args: [
          {
            tokenIn: tokenAddressA,
            tokenOut: tokenAddressB,
            indexPath: swapIndexPath,
            amountOut: parseAmountToBigInt(value, tokenB),
            sqrtPriceLimitX96,
          },
        ],
      });
      console.log("newAmountA", newAmountA);
      setAmountA(parseBigIntToAmount(newAmountA.result, tokenA));
      setIsExactInput(false);
    } catch (e: any) {
      message.error(e.message);
    }
  };

  const handleAmountAChange = (e: any) => {
    const value = parseFloat(e.target.value);
    setAmountA(value);
    setIsExactInput(true);
  };

  const handleAmountBChange = (e: any) => {
    const value = parseFloat(e.target.value);
    setAmountB(value);
    setIsExactInput(false);
  };

  const handleSwitch = () => {
    const tempToken = tokenA;
    const tempAmount = amountA;
    setTokenA(tokenB);
    setTokenB(tempToken);
    setAmountA(amountB);
    setAmountB(tempAmount);
  };

  useEffect(() => {
    if (isExactInput) {
      updateAmountBWithAmountA(amountA);
    } else {
      updateAmountAWithAmountB(amountB);
    }
  }, [isExactInput, tokenAddressA, tokenAddressB, amountA, amountB]);

  const { writeContractAsync: writeSwapExactInput } =
    useWriteSwapRouterExactInput();
  const { writeContractAsync: writeSwapExactOutput } =
    useWriteSwapRouterExactOutput();
  const { writeContractAsync: writeErc20Approve } = useWriteErc20Approve();

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-2xl shadow-lg text-center max-w-md w-full mx-4">
          <p className="mb-6 text-gray-600 text-lg">请连接您的钱包以开始交易</p>
          <ConnectButton />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Card
          title={
            <span className="text-xl font-semibold text-gray-900">Swap</span>
          }
          className="bg-white shadow-xl rounded-2xl border-0"
        >
          {/* From Token Input */}
          <div className="mb-1">
            <div className="bg-gray-50 rounded-2xl p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <Input
                    variant="borderless"
                    value={amountA}
                    onChange={(e) => handleAmountAChange(e)}
                    placeholder="0"
                    className="text-4xl font-medium p-0 h-auto border-0"
                    style={{
                      fontSize: "36px",
                      fontWeight: "500",
                      background: "transparent",
                      boxShadow: "none",
                    }}
                  />
                </div>
                <div className="ml-4">
                  <Select
                    value={tokenA?.symbol}
                    onChange={(value) => {
                      const selectedToken = tokens.find(
                        (t) => t.symbol === value
                      );
                      if (selectedToken) setTokenA(selectedToken);
                    }}
                    className="min-w-[100px]"
                    size="large"
                    suffixIcon={
                      <svg
                        className="w-4 h-4 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    }
                    style={{
                      background: "white",
                      borderRadius: "20px",
                      padding: "4px 8px",
                    }}
                  >
                    {tokens.map((token) => (
                      <Option key={token.symbol} value={token.symbol}>
                        <div className="flex items-center space-x-2">
                          <div className="w-6 h-6 rounded-full flex items-center justify-center">
                            <span className="text-white text-xs font-bold">
                              {token.symbol[0]}:{token.icon}
                            </span>
                          </div>
                          <span className="font-medium">{token.symbol}</span>
                        </div>
                      </Option>
                    ))}
                  </Select>
                </div>
              </div>
              <div className="flex justify-between items-center mt-2">
                <div></div>
                <div className="text-right">
                  <Text type="secondary" className="text-sm">
                    Balance: <Balance token={tokenA} />
                  </Text>
                </div>
              </div>
            </div>
          </div>

          {/* Swap Direction Button */}
          <div className="flex justify-center my-4">
            <Button
              shape="circle"
              icon={<SwapOutlined className="text-gray-600" />}
              size="large"
              onClick={handleSwitch}
              className="bg-gray-100 border-gray-200 hover:bg-gray-200 hover:border-gray-300 w-10 h-10 flex items-center justify-center"
            />
          </div>

          {/* To Token Input */}
          <div className="mb-6">
            <div className="bg-gray-50 rounded-2xl p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <Input
                    variant="borderless"
                    value={amountB}
                    onChange={(e) => handleAmountBChange(e)}
                    placeholder="0"
                    className="text-4xl font-medium p-0 h-auto border-0"
                    style={{
                      fontSize: "36px",
                      fontWeight: "500",
                      background: "transparent",
                      boxShadow: "none",
                    }}
                  />
                </div>
                <div className="ml-4">
                  <Select
                    value={tokenB?.symbol}
                    onChange={(value) => {
                      const selectedToken = tokens.find(
                        (t) => t.symbol === value
                      );
                      if (selectedToken) setTokenB(selectedToken);
                    }}
                    className="min-w-[100px]"
                    size="large"
                    suffixIcon={
                      <svg
                        className="w-4 h-4 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    }
                    style={{
                      background: "white",
                      borderRadius: "20px",
                      padding: "4px 8px",
                    }}
                  >
                    {tokens.map((token) => (
                      <Option key={token.symbol} value={token.symbol}>
                        <div className="flex items-center space-x-2">
                          <div className="w-6 h-6 rounded-full flex items-center justify-center">
                            <span className="text-white text-xs font-bold">
                              {token.symbol[0]}:{token.icon}
                            </span>
                          </div>
                          <span className="font-medium">{token.symbol}</span>
                        </div>
                      </Option>
                    ))}
                  </Select>
                </div>
              </div>
              <div className="flex justify-between items-center mt-2">
                <div></div>
                <div className="text-right">
                  <Text type="secondary" className="text-sm">
                    Balance: <Balance token={tokenB} />
                  </Text>
                </div>
              </div>
            </div>
          </div>

          {/* Swap Execute Button */}
          <Button
            type="primary"
            size="large"
            block
            className="h-14 text-lg font-semibold rounded-2xl border-0"
            style={{
              background: "#4F46E5",
              fontSize: "18px",
              color: "white",
            }}
            disabled={!tokenAddressA || !tokenAddressB || !amountA || !amountB}
            loading={loading}
            onClick={async () => {
              setLoading(true);
              try {
                if (isExactInput) {
                  const swapParams = {
                    tokenIn: tokenAddressA!,
                    tokenOut: tokenAddressB!,
                    indexPath: swapIndexPath,
                    amountIn: parseAmountToBigInt(amountA, tokenA),
                    amountOutMinimum: parseAmountToBigInt(amountB, tokenB),
                    sqrtPriceLimitX96: sqrtPriceLimitX96,
                    recipient: address as `0x${string}`,
                    deadline: BigInt(Math.floor(Date.now() / 1000) + 1000),
                  };
                  console.log("swapParams", swapParams);
                  await writeErc20Approve({
                    address: tokenAddressA!,
                    args: [
                      getContractAddress("SwapRouter"),
                      swapParams.amountIn,
                    ],
                  });
                  await writeSwapExactInput({
                    address: getContractAddress("SwapRouter"),
                    args: [swapParams],
                  });
                } else {
                  const swapParams = {
                    tokenIn: tokenAddressA!,
                    tokenOut: tokenAddressB!,
                    indexPath: swapIndexPath,
                    amountOut: parseAmountToBigInt(amountB, tokenB),
                    amountInMaximum: parseAmountToBigInt(
                      Math.ceil(amountA),
                      tokenA
                    ),
                    recipient: address as `0x${string}`,
                    deadline: BigInt(Math.floor(Date.now() / 1000) + 1000),
                    sqrtPriceLimitX96: sqrtPriceLimitX96,
                  };
                  console.log("swapParams", swapParams);
                  await writeErc20Approve({
                    address: tokenAddressA!,
                    args: [
                      getContractAddress("SwapRouter"),
                      swapParams.amountInMaximum,
                    ],
                  });
                  await writeSwapExactOutput({
                    address: getContractAddress("SwapRouter"),
                    args: [swapParams],
                  });
                }
                message.success("Swap successful");
                setAmountA(NaN);
                setAmountB(NaN);
              } catch (error: any) {
                message.error(error.message);
              } finally {
                setLoading(false);
              }
            }}
          >
            Swap
          </Button>
        </Card>
      </div>
    </div>
  );
};

export default SwapPage;
