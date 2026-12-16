import { PersonLink } from "@/components/movie/movie-page/people-link";
import { FilterEnum, type MoviePersonOut } from "@/orval_api/model";

type Props = {
  directors: MoviePersonOut[];
  avatarURL: string;
};

export const DirectorsList = ({ avatarURL, directors = [] }: Props) => (
  <section className="min-w-0 space-y-3">
    <ul className="space-y-1">
      {directors.map((director, index) => (
        <li key={director.key} className="min-w-0">
          <PersonLink
            avatarURL={avatarURL}
            person={director}
            linkQueryParam={FilterEnum.director}
            type="directors"
            variant="director-row"
          />
          {index < directors.length - 1 && (
            <div
              aria-hidden="true"
              className="mt-3 ml-16 flex items-center gap-2"
            >
              <span className="ts-divider-horizontal ts-line-lit flex-1" />
              <span className="border-ts-border-illuminated bg-ts-violet size-2 rotate-45 border shadow-[var(--ts-shadow-glow-cyan)]" />
              <span className="ts-divider-horizontal ts-line-lit flex-1" />
            </div>
          )}
        </li>
      ))}
    </ul>
  </section>
);
