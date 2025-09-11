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
  Tag,
  Pagination,
  message,
} from "antd";
import type { TableProps } from "antd";
import AddPoolModal from "@/components/AddPoolModal";
import {
  useReadPoolManagerGetAllPools,
  useWritePoolManagerCreateAndInitializePoolIfNecessary,
} from "@/utils/contracts";
import { getContractAddress } from "@/utils/common";
import Link from "next/link";

const { Title } = Typography;

interface PoolData {
  token0: string;
  token1: string;
  index: number;
  fee: number;
  tickLower: number;
  tickUpper: number;
  liquidity: bigint;
  sqrtPriceX96: bigint;
}

// 模拟池子数据
// const poolData: PoolData[] = Array.from({ length: 10 }, (_, index) => ({
//   token0: "0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984",
//   token1: "0xEcd0D12E21805803f70de03B72B1C162dB0898d9",
//   index: 0,
//   fee: 3000,
//   tickLower: -100000,
//   tickUpper: 100000,
//   liquidity: BigInt("10001605425487498302164"),
//   sqrtPriceX96: BigInt("7922737261735934252089901697281"),
// }));

const PoolPageTable = () => {
  const { isConnected } = useAccount();
  const [openAddPoolModal, setOpenAddPoolModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const { data = [], refetch } = useReadPoolManagerGetAllPools({
    address: getContractAddress("PoolManager"),
  });

  const { writeContractAsync } =
    useWritePoolManagerCreateAndInitializePoolIfNecessary();

  const columns: TableProps<PoolData>["columns"] = [
    {
      title: "Token0",
      dataIndex: "token0",
      key: "token0",
      width: 300,
      render: (text: string) => (
        <div className="font-medium text-gray-900">{text}</div>
      ),
    },
    {
      title: "Token1",
      dataIndex: "token1",
      key: "token1",
      width: 300,
      render: (text: string) => (
        <div className="font-medium text-gray-900">{text}</div>
      ),
    },
    {
      title: "Index",
      dataIndex: "index",
      key: "index",
      width: 120,
      render: (text: number) => (
        <div className="font-medium text-gray-900">{text}</div>
      ),
    },
    {
      title: "Fee",
      dataIndex: "fee",
      key: "fee",
      width: 120,
      render: (text: number) => (
        <Tag className="rounded-full bg-gray-100 text-gray-700 border-0 px-3 py-1">
          {text}
        </Tag>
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
      title: "Liquidity",
      dataIndex: "liquidity",
      key: "liquidity",
      width: 120,
      render: (text: bigint) => (
        <div className="font-medium text-gray-900">{text.toString()}</div>
      ),
    },
    {
      title: "Price",
      dataIndex: "sqrtPriceX96",
      key: "sqrtPriceX96",
      width: 120,
      render: (text: bigint) => (
        <div className="font-medium text-gray-900">{text.toString()}</div>
      ),
    },
  ];

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-2xl shadow-lg text-center max-w-md w-full mx-4">
          <p className="mb-6 text-gray-600 text-lg">
            请连接您的钱包以查看流动性池
          </p>
          <ConnectButton />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-9xl mx-auto">
        <div className="mb-8">
          <Title
            level={1}
            className="!text-3xl !font-bold !text-gray-900 !mb-2"
          >
            Pool
          </Title>
        </div>

        <Card className="shadow-sm border-0 rounded-2xl overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <div className="flex justify-between items-center">
              <Title
                level={3}
                className="!text-xl !font-semibold !text-gray-900 !mb-0"
              >
                Pool list
              </Title>
              <Space size="middle">
                <Link href="/positions">
                  <Button
                    size="large"
                    className="h-10 px-6 rounded-xl border-gray-200 text-gray-700 hover:border-gray-300 hover:text-gray-900 font-medium"
                  >
                    My Positions
                  </Button>
                </Link>
                <Button
                  type="primary"
                  size="large"
                  loading={loading}
                  className="h-10 px-6 rounded-xl bg-blue-500 hover:bg-blue-600 border-0 font-medium shadow-sm"
                  onClick={() => setOpenAddPoolModal(true)}
                >
                  Add Pool
                </Button>
              </Space>
            </div>
          </div>

          <div className="overflow-x-auto">
            <Table<PoolData>
              columns={columns}
              dataSource={data}
              pagination={false}
              className="pool-table"
              rowClassName="hover:bg-gray-50 transition-colors duration-150"
              size="large"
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

        <AddPoolModal
          open={openAddPoolModal}
          onCancel={() => setOpenAddPoolModal(false)}
          onCreatePool={async (createParams) => {
            console.log("get createParams", createParams);
            setLoading(true);
            setOpenAddPoolModal(false);
            try {
              // PoolManager write
              await writeContractAsync({
                address: getContractAddress("PoolManager"),
                args: [
                  {
                    token0: createParams.token0,
                    token1: createParams.token1,
                    fee: createParams.fee,
                    tickLower: createParams.tickLower,
                    tickUpper: createParams.tickUpper,
                    sqrtPriceX96: createParams.sqrtPriceX96,
                  },
                ],
              });
              message.success("Create Pool Success If Necessary");
              refetch();
              // message.success("Create Pool Success If Necessary");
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

export default function PoolPage() {
  return <PoolPageTable />;
}
