import { event } from "react-ga";

import React from "react";
import _ from "lodash";

import { Song } from "./types/song";
import { GuessType } from "./types/guess";

import { todaysSolution } from "./helpers";
import { songs } from "./constants";

import { Header, InfoPopUp, Game, Footer } from "./components";

import * as Styled from "./app.styled";

function App() {
  const initialGuess = {
    song: undefined,
    skipped: false,
    isCorrect: undefined,
  } as GuessType;
  const createEmptyGuesses = () =>
    Array.from({ length: 6 }, () => ({ ...initialGuess })) as GuessType[];

  const [guesses, setGuesses] = React.useState<GuessType[]>(
    createEmptyGuesses()
  );
  const [currentTry, setCurrentTry] = React.useState<number>(0);
  const [selectedSong, setSelectedSong] = React.useState<Song>();
  const [didGuess, setDidGuess] = React.useState<boolean>(false);
  const [currentSolution, setCurrentSolution] =
    React.useState<Song>(todaysSolution);

  const firstRun = localStorage.getItem("firstRun") === null;
  let stats = JSON.parse(localStorage.getItem("stats") || "{}");

  React.useEffect(() => {
    if (Array.isArray(stats)) {
      const visitedToday = _.isEqual(
        todaysSolution,
        stats[stats.length - 1].solution
      );

      if (!visitedToday) {
        stats.push({
          solution: todaysSolution,
          currentTry: 0,
          didGuess: 0,
        });
      } else {
        const { currentTry, guesses, didGuess, solution } =
          stats[stats.length - 1];
        setCurrentTry(currentTry);
        setGuesses(guesses);
        setDidGuess(didGuess);
        setCurrentSolution(solution);
      }
    } else {
      // initialize stats
      // useEffect below does rest
      stats = [];
      stats.push({
        solution: todaysSolution,
      });
    }
  }, []);

  React.useEffect(() => {
    if (Array.isArray(stats)) {
      stats[stats.length - 1].currentTry = currentTry;
      stats[stats.length - 1].didGuess = didGuess;
      stats[stats.length - 1].guesses = guesses;
    }
  }),
    [guesses, currentTry, didGuess];

  React.useEffect(() => {
    localStorage.setItem("stats", JSON.stringify(stats));
  }, [stats]);

  const [isInfoPopUpOpen, setIsInfoPopUpOpen] =
    React.useState<boolean>(firstRun);

  const openInfoPopUp = React.useCallback(() => {
    setIsInfoPopUpOpen(true);
  }, []);

  const closeInfoPopUp = React.useCallback(() => {
    if (firstRun) {
      localStorage.setItem("firstRun", "false");
      setIsInfoPopUpOpen(false);
    } else {
      setIsInfoPopUpOpen(false);
    }
  }, [localStorage.getItem("firstRun")]);

  const skip = React.useCallback(() => {
    setGuesses((guesses: GuessType[]) => {
      const newGuesses = [...guesses];
      newGuesses[currentTry] = {
        song: undefined,
        skipped: true,
        isCorrect: undefined,
      };

      return newGuesses;
    });

    setCurrentTry((currentTry) => currentTry + 1);

    event({
      category: "Game",
      action: "Skip",
    });
  }, [currentTry]);

  const guess = React.useCallback(() => {
    if (!selectedSong) {
      alert("Choose a song");
      return;
    }
    const isCorrect = selectedSong.youtubeId === currentSolution.youtubeId;

    setGuesses((guesses: GuessType[]) => {
      const newGuesses = [...guesses];
      newGuesses[currentTry] = {
        song: selectedSong,
        skipped: false,
        isCorrect: isCorrect,
      };

      return newGuesses;
    });

    setCurrentTry((currentTry) => currentTry + 1);
    setSelectedSong(undefined);

    if (isCorrect) {
      setDidGuess(true);
    }

    event({
      category: "Game",
      action: "Guess",
      label: `${selectedSong.artist} - ${selectedSong.name}`,
      value: isCorrect ? 1 : 0,
    });
  }, [currentTry, currentSolution, selectedSong]);

  const playNewSong = React.useCallback(() => {
    const availableSongs = songs.filter(
      (song) => song.youtubeId !== currentSolution.youtubeId
    );
    const randomIndex = Math.floor(Math.random() * availableSongs.length);
    const nextSolution = availableSongs[randomIndex] || currentSolution;

    setCurrentSolution(nextSolution);
    setGuesses(createEmptyGuesses());
    setCurrentTry(0);
    setSelectedSong(undefined);
    setDidGuess(false);

    event({
      category: "Game",
      action: "New song",
      label: `${nextSolution.artist} - ${nextSolution.name}`,
    });
  }, [currentSolution]);

  return (
    <Styled.Page>
      <Header openInfoPopUp={openInfoPopUp} />
      {isInfoPopUpOpen && <InfoPopUp onClose={closeInfoPopUp} />}
      <Styled.Hero>
        <Styled.HeroTitle>DESPEDIDA DE MADO EDITION</Styled.HeroTitle>
        <Styled.HeroTagline>
          DO YOU KNOW YOUR SHIT???
        </Styled.HeroTagline>
      </Styled.Hero>
      <Styled.Container>
        <Game
          guesses={guesses}
          didGuess={didGuess}
          todaysSolution={currentSolution}
          currentTry={currentTry}
          setSelectedSong={setSelectedSong}
          skip={skip}
          guess={guess}
          playNewSong={playNewSong}
        />
      </Styled.Container>
      {/* <Footer /> */}
    </Styled.Page>
  );
}

export default App;
