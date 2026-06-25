import { useState, useEffect } from "react";
import toast, { Toaster } from "react-hot-toast";

import SearchBar from "../SearchBar/SearchBar";
import MovieGrid from "../MovieGrid/MovieGrid";
import Loader from "../Loader/Loader";
import ErrorMessage from "../ErrorMessage/ErrorMessage";
import MovieModal from "../MovieModal/MovieModal";
import type { Movie } from "../../types/movie";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import Pagination from "../Pagination/Pagination";
import "./App.module.css";
import { fetchMovies } from "../../services/movieService";

export default function App() {
  const [query, setQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const {
    data = { results: [], total_pages: 1 },
    isLoading,
    isError,
    isSuccess,
  } = useQuery({
    queryKey: ["movies", query, currentPage],
    queryFn: () => fetchMovies(query, currentPage),
    enabled: query !== "",
    placeholderData: keepPreviousData,
  });

  useEffect(() => {
    if (query === "" || isLoading || isError || isSuccess) return;

    if (data.results.length === 0) {
      toast.error("No movies found for your request");
    }
  }, [data, isLoading, isError, query]);

  const openModal = (movie: Movie) => {
    setSelectedMovie(movie);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setSelectedMovie(null);
    setIsModalOpen(false);
  };

  function onSubmit(query: string) {
    setQuery(query);
    setCurrentPage(1);
  }

  return (
    <div className="css.app">
      <Toaster position="top-right" />
      <SearchBar onSubmit={onSubmit} />

      {isLoading && <Loader />}
      {isError && <ErrorMessage />}
      {data.results.length > 0 && (
        <>
          <MovieGrid movies={data.results} onSelect={openModal} />
          <Pagination
            pageCount={data.total_pages}
            forcePage={currentPage}
            onPageChange={setCurrentPage}
          />
        </>
      )}

      {isModalOpen && selectedMovie && (
        <MovieModal movie={selectedMovie} onClose={closeModal} />
      )}
    </div>
  );
}
