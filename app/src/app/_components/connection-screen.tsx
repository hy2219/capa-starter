import { ConnectionResult } from '@/features/connection/api/get-connection';

export const ConnectionScreen = ({
  result,
}: {
  result: ConnectionResult;
}) => {
  return (
    <main>
      <h1>시험용 연결 확인</h1>
      <p>{result.message}</p>
    </main>
  );
};
