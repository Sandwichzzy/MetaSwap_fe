"use client";

import { useAccount } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useState } from "react";
import { Card, Input, Button, Typography, Select } from "antd";
import { SwapOutlined } from "@ant-design/icons";

const { Text } = Typography;
const { Option } = Select;

// 定义代币接口
interface Token {
  symbol: string;
  name: string;
  icon: string;
  decimals: number;
  color: string;
}

// 模拟代币数据
const tokens: Token[] = [
  {
    symbol: "ETH",
    name: "Ethereum",
    icon: "🔷",
    decimals: 18,
    color: "#627EEA",
  },
  { symbol: "XRP", name: "Ripple", icon: "⚫", decimals: 6, color: "#000000" },
  {
    symbol: "USDT",
    name: "Tether USD",
    icon: "💚",
    decimals: 6,
    color: "#26A17B",
  },
  {
    symbol: "USDC",
    name: "USD Coin",
    icon: "🔵",
    decimals: 6,
    color: "#2775CA",
  },
];

const SwapPage = () => {
  const { isConnected } = useAccount();
  const [tokenA, setTokenA] = useState<Token>(tokens[0]); // ETH
  const [tokenB, setTokenB] = useState<Token>(tokens[1]); // XRP
  const [amountA, setAmountA] = useState<string>("");
  const [amountB, setAmountB] = useState<string>("");

  const handleSwapTokens = () => {
    const tempToken = tokenA;
    const tempAmount = amountA;
    setTokenA(tokenB);
    setTokenB(tempToken);
    setAmountA(amountB);
    setAmountB(tempAmount);
  };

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
                    onChange={(e) => setAmountA(e.target.value)}
                    placeholder="0"
                    className="text-4xl font-medium p-0 h-auto border-0"
                    style={{
                      fontSize: "36px",
                      fontWeight: "500",
                      background: "transparent",
                      boxShadow: "none",
                    }}
                  />
                  <div className="mt-1">
                    <Text type="secondary" className="text-sm">
                      $0.00
                    </Text>
                  </div>
                </div>
                <div className="ml-4">
                  <Select
                    value={tokenA.symbol}
                    onChange={(value) => {
                      const selectedToken = tokens.find(
                        (t) => t.symbol === value
                      );
                      if (selectedToken) setTokenA(selectedToken);
                    }}
                    className="min-w-[100px]"
                    size="large"
                    bordered={false}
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
                          <div
                            className="w-6 h-6 rounded-full flex items-center justify-center"
                            style={{ backgroundColor: token.color }}
                          >
                            <span className="text-white text-xs font-bold">
                              {token.symbol === "ETH"
                                ? "E"
                                : token.symbol === "XRP"
                                ? "X"
                                : token.symbol[0]}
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
                    Balance: {tokenA.symbol === "ETH" ? "23.491" : "0"}{" "}
                    <Button
                      size="small"
                      type="link"
                      className="p-0 h-auto text-blue-500 font-medium"
                      style={{ fontSize: "12px" }}
                    >
                      Max
                    </Button>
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
              onClick={handleSwapTokens}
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
                    onChange={(e) => setAmountB(e.target.value)}
                    placeholder="0"
                    className="text-4xl font-medium p-0 h-auto border-0"
                    style={{
                      fontSize: "36px",
                      fontWeight: "500",
                      background: "transparent",
                      boxShadow: "none",
                    }}
                  />
                  <div className="mt-1">
                    <Text type="secondary" className="text-sm">
                      $0.00
                    </Text>
                  </div>
                </div>
                <div className="ml-4">
                  <Select
                    value={tokenB.symbol}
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
                          <div
                            className="w-6 h-6 rounded-full flex items-center justify-center"
                            style={{ backgroundColor: token.color }}
                          >
                            <span className="text-white text-xs font-bold">
                              {token.symbol === "ETH"
                                ? "E"
                                : token.symbol === "XRP"
                                ? "X"
                                : token.symbol[0]}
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
                    Balance: 0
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
