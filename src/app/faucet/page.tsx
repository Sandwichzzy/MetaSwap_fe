"use client";
import { useAccount, useWaitForTransactionReceipt } from "wagmi";
import { getContractAddress } from "@/utils/common";
import { useState, useEffect } from "react";
import { useWriteDebugTokenMint } from "@/utils/contracts";
import { Button, message, Select, Card, Input, Space } from "antd";

const FaucetPage = () => {
  const { address, isConnected } = useAccount();
  const [tokenAddress, setTokenAddress] = useState<`0x${string}`>(
    getContractAddress("DebugTokenA")
  );
  const [amount, setAmount] = useState<string>("1000000000000000000");
  const { writeContractAsync } = useWriteDebugTokenMint();
  const [isLoading, setIsLoading] = useState(false);
  const [txHash, setTxHash] = useState<`0x${string}` | undefined>();

  // 使用 useWaitForTransactionReceipt 钩子等待交易完成
  const {
    data: receipt,
    isSuccess,
    isError,
    error,
  } = useWaitForTransactionReceipt({
    hash: txHash,
  });

  // 监听交易状态变化
  useEffect(() => {
    if (isSuccess && receipt) {
      if (receipt.status === "success") {
        message.success("Minted successfully!");
      } else {
        message.error("Mint failed");
      }
      setTxHash(undefined); // 重置交易哈希
      setIsLoading(false);
    }
  }, [isSuccess, receipt]);

  useEffect(() => {
    if (isError && error) {
      message.error(`Transaction failed: ${error.message}`);
      setTxHash(undefined); // 重置交易哈希
      setIsLoading(false);
    }
  }, [isError, error]);

  const handleMint = async () => {
    if (!isConnected) {
      message.warning("Please connect your wallet");
      return;
    }

    console.log("mint", tokenAddress, address, amount);
    setIsLoading(true);

    try {
      const tx = await writeContractAsync({
        address: tokenAddress,
        args: [address as `0x${string}`, BigInt(amount)],
      });

      // 设置交易哈希，触发 useWaitForTransactionReceipt
      setTxHash(tx);
    } catch (error: any) {
      message.error(error.message);
      setIsLoading(false);
    }
  };

  return (
    <Card title="Token Faucet">
      <Space direction="vertical" size={16}>
        <Select
          value={tokenAddress}
          onChange={(value) => setTokenAddress(value)}
        >
          <Select.Option value={getContractAddress("DebugTokenA")}>
            DebugTokenA({getContractAddress("DebugTokenA")})
          </Select.Option>
          <Select.Option value={getContractAddress("DebugTokenB")}>
            DebugTokenB({getContractAddress("DebugTokenB")})
          </Select.Option>
          <Select.Option value={getContractAddress("DebugTokenC")}>
            DebugTokenC({getContractAddress("DebugTokenC")})
          </Select.Option>
        </Select>
        <Input
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Amount"
        />
        <p>
          tokenAddress: {tokenAddress}
          <br />
          amount: {amount.slice(0, -18) || "<1"} Token
        </p>
        <Button type="primary" loading={isLoading} onClick={handleMint}>
          Mint
        </Button>
      </Space>
    </Card>
  );
};

export default FaucetPage;
