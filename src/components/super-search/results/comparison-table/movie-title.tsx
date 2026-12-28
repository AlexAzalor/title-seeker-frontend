import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Film } from "lucide-react";
import { POSTER_URL } from "@/lib/constants";
import type { SuperSearchMovieOut } from "@/orval_api/model";

function Thumbnail({ poster }: { poster: string }) {
  const [failed, setFailed] = useState(false);
  return poster && POSTER_URL && !failed ? (
    <Image
      src={`${POSTER_URL}/posters/${poster}`}
      width={128}
      height={76}
      alt=""
      onError={() => setFailed(true)}
    />
  ) : (
    <Film aria-hidden />
  );
}

export function MovieTitle({ movie }: { movie: SuperSearchMovieOut }) {
  return (
    <Link
      title={movie.title}
      href={`/movies/${movie.key}#movie`}
      prefetch={false}
    >
      <Thumbnail poster={movie.poster} />
      <span className="truncate">{movie.title}</span>
    </Link>
  );
}
