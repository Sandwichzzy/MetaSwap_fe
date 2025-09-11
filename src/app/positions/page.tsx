"use client";

import { useAccount } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useState } from "react";
import {
  Table,
  Button,
  Typography,
  Card,
  Space,
  Pagination,
  message,
} from "antd";
import type { TableProps } from "antd";
import AddPositionModal from "@/components/AddPositionModal";
import {
  useReadPositionManagerGetAllPositions,
  useWriteErc20Approve,
  useWritePositionManagerMint,
  useWritePositionManagerBurn,
  useWritePositionManagerCollect,
} from "@/utils/contracts";
import { getContractAddress } from "@/utils/common";

const { Title } = Typography;

interface PositionData {
  id: bigint;
  owner: string;
  token0: string;
  token1: string;
  index: number;
  fee: number;
  liquidity: bigint;
  tickLower: number;
  tickUpper: number;
  tokensOwed0: bigint;
  tokensOwed1: bigint;
  feeGrowthInside0LastX128: bigint;
  feeGrowthInside1LastX128: bigint;
}

const PositionsPageTable = () => {
  const { address, isConnected } = useAccount();
  const [openAddPositionModal, setOpenAddPositionModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const { data = [], refetch } = useReadPositionManagerGetAllPositions({
    address: getContractAddress("PositionManager"),
  });

  const { writeContractAsync } = useWritePositionManagerMint();
  const { writeContractAsync: writeErc20Approve } = useWriteErc20Approve();
  const { writeContractAsync: writePositionManagerBurn } =
    useWritePositionManagerBurn();
  const { writeContractAsync: writePositionManagerCollect } =
    useWritePositionManagerCollect();

  const columns: TableProps<PositionData>["columns"] = [
    {
      title: "Owner",
      dataIndex: "owner",
      key: "owner",
      width: 200,
      ellipsis: true,
      render: (text: string) => (
        <div className="font-mono text-sm text-gray-700">{text}</div>
      ),
    },
    {
      title: "Token 0",
      dataIndex: "token0",
      key: "token0",
      width: 200,
      ellipsis: true,
      render: (text: string) => (
        <div className="font-mono text-sm text-gray-700">{text}</div>
      ),
    },
    {
      title: "Token 1",
      dataIndex: "token1",
      key: "token1",
      width: 200,
      ellipsis: true,
      render: (text: string) => (
        <div className="font-mono text-sm text-gray-700">{text}</div>
      ),
    },
    {
      title: "Index",
      dataIndex: "index",
      key: "index",
      width: 80,
      render: (text: number) => (
        <div className="font-medium text-gray-900">{text}</div>
      ),
    },
    {
      title: "Fee",
      dataIndex: "fee",
      key: "fee",
      width: 100,
      render: (text: number) => (
        <div className="font-medium text-gray-900">{text}</div>
      ),
    },
    {
      title: "Liquidity",
      dataIndex: "liquidity",
      key: "liquidity",
      width: 150,
      render: (value: bigint) => (
        <div className="font-medium text-gray-900">{value.toString()}</div>
      ),
    },
    {
      title: "Tick Lower",
      dataIndex: "tickLower",
      key: "tickLower",
      width: 120,
      render: (text: number) => (
        <div className="font-medium text-gray-900">{text}</div>
      ),
    },
    {
      title: "Tick Upper",
      dataIndex: "tickUpper",
      key: "tickUpper",
      width: 120,
      render: (text: number) => (
        <div className="font-medium text-gray-900">{text}</div>
      ),
    },
    {
      title: "Tokens Owed 0",
      dataIndex: "tokensOwed0",
      key: "tokensOwed0",
      width: 140,
      render: (value: bigint) => (
        <div className="font-medium text-gray-900">{value.toString()}</div>
      ),
    },
    {
      title: "Tokens Owed 1",
      dataIndex: "tokensOwed1",
      key: "tokensOwed1",
      width: 140,
      render: (value: bigint) => (
        <div className="font-medium text-gray-900">{value.toString()}</div>
      ),
    },
    {
      title: "Fee Growth Inside 0",
      dataIndex: "feeGrowthInside0LastX128",
      key: "feeGrowthInside0LastX128",
      width: 160,
      render: (value: bigint) => (
        <div className="font-medium text-gray-900">{value.toString()}</div>
      ),
    },
    {
      title: "Fee Growth Inside 1",
      dataIndex: "feeGrowthInside1LastX128",
      key: "feeGrowthInside1LastX128",
      width: 160,
      render: (value: bigint) => (
        <div className="font-medium text-gray-900">{value.toString()}</div>
      ),
    },
    {
      title: "Actions",
      key: "actions",
      width: 150,
      fixed: "right",
      render: (_, item) => (
        <Space size="small">
          {item.liquidity > 0 && (
            <Button
              type="link"
              className="p-0 h-auto text-blue-600 hover:text-blue-800"
              onClick={async () => {
                try {
                  await writePositionManagerBurn({
                    address: getContractAddress("PositionManager"),
                    args: [item.id],
                  });
                  refetch();
                  message.success("Remove Success");
                } catch (error: any) {
                  message.error(error.message);
                }
              }}
            >
              Remove
            </Button>
          )}
          {(item.tokensOwed0 > 0 || item.tokensOwed1 > 0) && (
            <Button
              type="link"
              className="p-0 h-auto text-blue-600 hover:text-blue-800"
              onClick={async () => {
                try {
                  await writePositionManagerCollect({
                    address: getContractAddress("PositionManager"),
                    args: [item.id, address as `0x${string}`],
                  });
                  refetch();
                  message.success("Collect Success");
                } catch (error: any) {
                  message.error(error.message);
                }
              }}
            >
              Collect
            </Button>
          )}
        </Space>
      ),
    },
  ];

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-2xl shadow-lg text-center max-w-md w-full mx-4">
          <p className="mb-6 text-gray-600 text-lg">请连接您的钱包以查看持仓</p>
          <ConnectButton />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-full mx-auto">
        <div className="mb-8">
          <div className="flex justify-between items-center">
            <Title
              level={1}
              className="!text-3xl !font-bold !text-gray-900 !mb-0"
            >
              Positions
            </Title>
            <Button
              type="primary"
              size="large"
              loading={loading}
              className="h-10 px-6 rounded-xl bg-blue-500 hover:bg-blue-600 border-0 font-medium shadow-sm"
              onClick={() => setOpenAddPositionModal(true)}
            >
              Add
            </Button>
          </div>
        </div>

        <Card className="shadow-sm border-0 rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <Title
              level={3}
              className="!text-xl !font-semibold !text-gray-900 !mb-0"
            >
              My Positions
            </Title>
          </div>

          <div className="overflow-x-auto">
            <Table<PositionData>
              columns={columns}
              dataSource={data}
              pagination={false}
              className="positions-table"
              rowClassName="hover:bg-gray-50 transition-colors duration-150"
              size="large"
              scroll={{ x: "max-content" }}
            />
          </div>

          <div className="p-6 border-t border-gray-100 bg-gray-50/50">
            <div className="flex justify-center">
              <Pagination
                current={currentPage}
                pageSize={pageSize}
                total={data.length}
                showSizeChanger={false}
                showQuickJumper={false}
                onChange={(page, size) => {
                  setCurrentPage(page);
                  setPageSize(size || 10);
                }}
                className="custom-pagination"
                size="default"
              />
            </div>
          </div>
        </Card>

        <AddPositionModal
          open={openAddPositionModal}
          onCancel={() => setOpenAddPositionModal(false)}
          onCreatePosition={async (createParams) => {
            console.log("get createParams", createParams);
            if (address === undefined) {
              message.error("Please connect wallet first");
              return;
            }
            setLoading(true);
            setOpenAddPositionModal(false);
            try {
              await writeErc20Approve({
                address: createParams.token0,
                args: [
                  getContractAddress("PositionManager"),
                  createParams.amount0Desired,
                ],
              });
              await writeErc20Approve({
                address: createParams.token1,
                args: [
                  getContractAddress("PositionManager"),
                  createParams.amount1Desired,
                ],
              });
              await writeContractAsync({
                address: getContractAddress("PositionManager"),
                args: [
                  {
                    token0: createParams.token0,
                    token1: createParams.token1,
                    index: createParams.index,
                    amount0Desired: createParams.amount0Desired,
                    amount1Desired: createParams.amount1Desired,
                    recipient: address as `0x${string}`,
                    deadline: createParams.deadline,
                  },
                ],
              });
              refetch();
              // Position Manager write
              message.success("Add Position Success");
            } catch (error: any) {
              message.error(error.message);
            } finally {
              setLoading(false);
            }
          }}
        />
      </div>
    </div>
  );
};

export default function PositionsPage() {
  return <PositionsPageTable />;
}
