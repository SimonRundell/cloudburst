/**
 * Game page: plays a round of a chosen pack. Filled in during Phase 2.
 */
import { useParams } from 'react-router-dom';

export default function Game() {
  const { packId } = useParams();
  return (
    <div>
      <h1>Playing: {packId}</h1>
      <p>Game loop coming soon.</p>
    </div>
  );
}
