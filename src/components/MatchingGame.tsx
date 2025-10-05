import React, { useState, useEffect, useMemo } from "react";
import { Card } from "./Card";

interface CardData {
  id: number;
  set: string;
  type: "text" | "image";
  src: string;
  isMatched: boolean;
  isFlipped: boolean;
}

interface CardPair {
  id: number;
  text: string;
  image: string;
}

interface Session {
  id: string;
  name: string;
  pairs: CardPair[];
}

interface Conference {
  id: string;
  name: string;
  sessions: Session[];
}

interface CardSetManifest {
  conferences: Conference[];
}

export function MatchingGame() {
  const [availableConferences, setAvailableConferences] = useState<
    Conference[]
  >([]);
  const [currentConferenceId, setCurrentConferenceId] = useState<string>("");
  const [currentSessionId, setCurrentSessionId] = useState<string>("");
  const [cards, setCards] = useState<CardData[]>([]);
  const [selectedTextCard, setSelectedTextCard] = useState<CardData | null>(
    null
  );
  const [selectedImageCard, setSelectedImageCard] = useState<CardData | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [matchedPairs, setMatchedPairs] = useState<number>(0);
  const [isAwaitingAdvance, setIsAwaitingAdvance] = useState(false);
  const [pendingMatchIsCorrect, setPendingMatchIsCorrect] = useState<
    boolean | null
  >(null);

  // Load card sets from manifest
  useEffect(() => {
    const loadCardSets = async () => {
      try {
        setIsLoading(true);
        // Fetch the manifest file which contains all card sets
        const response = await fetch("/images/manifest.json");

        if (!response.ok) {
          throw new Error("Failed to load card manifest");
        }

        const data: CardSetManifest = await response.json();
        const conferences = data.conferences || [];

        if (conferences.length === 0) {
          setError(
            "No conference content found. Please add image pairs to the /public/images directory."
          );
          setIsLoading(false);
          return;
        }

        setAvailableConferences(conferences);

        // Default to the latest conference and its first session
        const firstConference = conferences[0];
        setCurrentConferenceId(firstConference.id);
        setCurrentSessionId(firstConference.sessions[0]?.id ?? "");
        setIsLoading(false);
      } catch (err) {
        console.error("Error loading card sets:", err);
        setError(
          "Failed to load conference data. Please check the console for details."
        );
        setIsLoading(false);
      }
    };

    loadCardSets();
  }, []);

  // Ensure the selected session stays in sync with the selected conference
  useEffect(() => {
    if (!currentConferenceId) return;

    const conference = availableConferences.find(
      (conf) => conf.id === currentConferenceId
    );
    if (!conference) {
      setError(`Conference "${currentConferenceId}" not found.`);
      return;
    }

    if (!conference.sessions.length) {
      setError(`No sessions found in the "${conference.name}" conference.`);
      return;
    }

    if (
      !currentSessionId ||
      !conference.sessions.some((session) => session.id === currentSessionId)
    ) {
      setCurrentSessionId(conference.sessions[0].id);
    }
  }, [currentConferenceId, currentSessionId, availableConferences]);

  // Load cards for the current session
  useEffect(() => {
    if (
      !currentConferenceId ||
      !currentSessionId ||
      availableConferences.length === 0
    )
      return;

    const loadCardsForSet = () => {
      const currentConference = availableConferences.find(
        (conf) => conf.id === currentConferenceId
      );

      if (!currentConference) {
        setError(`Conference "${currentConferenceId}" not found.`);
        return;
      }

      const currentSession = currentConference.sessions.find(
        (session) => session.id === currentSessionId
      );

      if (!currentSession) {
        setError(
          `Session "${currentSessionId}" not found in conference "${currentConference.name}".`
        );
        return;
      }

      const cardPairs = currentSession.pairs;

      if (cardPairs.length === 0) {
        setError(
          `No card pairs found in the "${currentSession.name}" session.`
        );
        return;
      }

      setError(null);

      const newCards: CardData[] = [];

      cardPairs.forEach((pair) => {
        newCards.push({
          id: pair.id,
          set: `${currentConferenceId}:${currentSessionId}`,
          type: "text",
          src: pair.text,
          isMatched: false,
          isFlipped: false,
        });

        newCards.push({
          id: pair.id,
          set: `${currentConferenceId}:${currentSessionId}`,
          type: "image",
          src: pair.image,
          isMatched: false,
          isFlipped: false,
        });
      });

      // Shuffle the cards
      setCards(newCards.sort(() => Math.random() - 0.5));

      // Reset game state
      setSelectedTextCard(null);
      setSelectedImageCard(null);
      setIsProcessing(false);
      setIsAwaitingAdvance(false);
      setPendingMatchIsCorrect(null);
      setMatchedPairs(0);
    };

    loadCardsForSet();
  }, [currentConferenceId, currentSessionId, availableConferences]);

  const handleConferenceChange = (
    event: React.ChangeEvent<HTMLSelectElement>
  ) => {
    setCurrentConferenceId(event.target.value);
    setCurrentSessionId("");
  };

  const handleSessionChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    setCurrentSessionId(event.target.value);
  };

  const handleCardClick = (clickedCard: CardData) => {
    // Prevent actions if we're processing a match or the card is already matched
    if (isProcessing || isAwaitingAdvance || clickedCard.isMatched) {
      return;
    }

    // Handle based on card type
    if (clickedCard.type === "text") {
      // Don't allow selecting if we already have a text card selected
      if (selectedTextCard) return;

      setSelectedTextCard(clickedCard);
    } else {
      // Don't allow selecting if we already have an image card selected
      if (selectedImageCard) return;

      setSelectedImageCard(clickedCard);
    }

    // Flip the clicked card
    setCards((prevCards) =>
      prevCards.map((card) =>
        card.id === clickedCard.id && card.type === clickedCard.type
          ? { ...card, isFlipped: true }
          : card
      )
    );

    // Check for a match when both cards are selected
    if (
      (clickedCard.type === "text" && selectedImageCard) ||
      (clickedCard.type === "image" && selectedTextCard)
    ) {
      const otherCard =
        clickedCard.type === "text" ? selectedImageCard : selectedTextCard;

      if (!otherCard) {
        return;
      }

      setIsProcessing(true);
      setIsAwaitingAdvance(true);
      setPendingMatchIsCorrect(clickedCard.id === otherCard.id);
    }
  };

  // Close specific lightbox when clicking outside a card
  const handleTextOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget && !isProcessing && selectedTextCard) {
      // Flip the card back if not matched
      setCards((prevCards) =>
        prevCards.map((card) =>
          card.id === selectedTextCard.id &&
          card.type === "text" &&
          !card.isMatched
            ? { ...card, isFlipped: false }
            : card
        )
      );

      setSelectedTextCard(null);
    }
  };

  const handleImageOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget && !isProcessing && selectedImageCard) {
      // Flip the card back if not matched
      setCards((prevCards) =>
        prevCards.map((card) =>
          card.id === selectedImageCard.id &&
          card.type === "image" &&
          !card.isMatched
            ? { ...card, isFlipped: false }
            : card
        )
      );

      setSelectedImageCard(null);
    }
  };

  // Render a magnified card
  const renderMagnifiedCard = (card: CardData) => {
    return (
      <div className="flex justify-center items-center p-4">
        <div
          className="relative bg-white rounded-lg shadow-2xl"
          style={{
            transform: "scale(1.5)",
            width: "auto",
            height: "auto",
            margin: "0 auto",
          }}
        >
          <img
            src={card.src}
            alt={`Card ${card.id}`}
            className="object-contain rounded-lg max-h-[40vh]"
            style={{ maxWidth: "100%" }}
          />
        </div>
      </div>
    );
  };

  const currentConference = useMemo(
    () =>
      availableConferences.find((conf) => conf.id === currentConferenceId) ??
      null,
    [availableConferences, currentConferenceId]
  );

  const currentSession = useMemo(
    () =>
      currentConference?.sessions.find(
        (session) => session.id === currentSessionId
      ) ?? null,
    [currentConference, currentSessionId]
  );

  const renderSelectors = () => {
    return (
      <div className="flex flex-wrap gap-4 justify-center items-center mb-4 w-full">
        <div className="flex gap-3 items-center">
          <label
            htmlFor="conference-selector"
            className="text-lg font-semibold text-gray-700"
          >
            Conference:
          </label>
          <select
            id="conference-selector"
            className="px-4 py-2 bg-white rounded-lg border border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
            value={currentConferenceId}
            onChange={handleConferenceChange}
            disabled={isLoading || isProcessing}
          >
            {availableConferences.map((conference) => (
              <option key={conference.id} value={conference.id}>
                {conference.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-3 items-center">
          <label
            htmlFor="session-selector"
            className="text-lg font-semibold text-gray-700"
          >
            Session:
          </label>
          <select
            id="session-selector"
            className="px-4 py-2 bg-white rounded-lg border border-gray-300 shadow-sm focus:border-blue-500 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
            value={currentSessionId}
            onChange={handleSessionChange}
            disabled={isLoading || isProcessing || !currentConference}
          >
            {currentConference?.sessions.map((session) => (
              <option key={session.id} value={session.id}>
                {session.name}
              </option>
            ))}
          </select>
        </div>
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="p-8 m-8 mx-auto max-w-3xl text-2xl text-center">
        Loading cards...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 m-8 mx-auto max-w-3xl text-2xl text-center text-red-600 bg-red-50 rounded-lg">
        {error}
      </div>
    );
  }

  const textCards = cards.filter((card) => card.type === "text");
  const imageCards = cards.filter((card) => card.type === "image");

  // Check if game is complete
  const isGameComplete = matchedPairs > 0 && matchedPairs === textCards.length;

  const handleAdvanceClick = () => {
    if (!isAwaitingAdvance || pendingMatchIsCorrect === null) {
      return;
    }

    if (pendingMatchIsCorrect && selectedTextCard && selectedImageCard) {
      setCards((prevCards) =>
        prevCards.map((card) =>
          card.id === selectedTextCard.id ? { ...card, isMatched: true } : card
        )
      );
      setMatchedPairs((prev) => prev + 1);
    } else if (
      !pendingMatchIsCorrect &&
      selectedTextCard &&
      selectedImageCard
    ) {
      setCards((prevCards) =>
        prevCards.map((card) => {
          if (card.isMatched) return card;

          if (
            (card.id === selectedTextCard.id && card.type === "text") ||
            (card.id === selectedImageCard.id && card.type === "image")
          ) {
            return { ...card, isFlipped: false };
          }

          return card;
        })
      );
    }

    setSelectedTextCard(null);
    setSelectedImageCard(null);
    setIsProcessing(false);
    setIsAwaitingAdvance(false);
    setPendingMatchIsCorrect(null);
  };

  return (
    <div className="flex flex-col w-full">
      {renderSelectors()}

      <h2 className="mb-2 text-xl font-bold text-center text-blue-700">
        {currentConference?.name}
      </h2>
      <p className="mb-4 text-center text-gray-600">
        Playing session:{" "}
        <span className="font-semibold text-blue-700">
          {currentSession?.name ?? "Select a session"}
        </span>
      </p>

      <div className="flex flex-row w-full h-[75vh] m-0">
        <div className="flex flex-col w-1/2 bg-blue-50 border-r border-gray-300">
          <div className="py-4 mb-0 text-2xl font-bold text-center text-white bg-blue-600 shadow-md">
            Speakers
          </div>
          <div
            className="grid gap-6 w-full p-8 bg-blue-50 h-[calc(75vh-4rem)] relative overflow-auto content-start"
            style={{
              gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
            }}
          >
            {textCards.map((card) => (
              <Card
                key={`text-${card.id}`}
                {...card}
                onClick={() => handleCardClick(card)}
                className={selectedTextCard?.id === card.id ? "invisible" : ""}
              />
            ))}

            {/* Text section lightbox */}
            {selectedTextCard && (
              <div
                className="flex absolute inset-0 z-10 justify-center items-center bg-black bg-opacity-70"
                onClick={handleTextOverlayClick}
              >
                <div className="w-[80%] max-w-xl">
                  {renderMagnifiedCard(selectedTextCard)}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col w-1/2 bg-blue-50 border-l border-gray-300">
          <div className="py-4 mb-0 text-2xl font-bold text-center text-white bg-blue-600 shadow-md">
            Images
          </div>
          <div
            className="grid gap-6 w-full p-8 bg-blue-50 h-[calc(75vh-4rem)] relative overflow-auto content-start"
            style={{
              gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
            }}
          >
            {imageCards.map((card) => (
              <Card
                key={`image-${card.id}`}
                {...card}
                onClick={() => handleCardClick(card)}
                className={selectedImageCard?.id === card.id ? "invisible" : ""}
              />
            ))}

            {/* Image section lightbox */}
            {selectedImageCard && (
              <div
                className="flex absolute inset-0 z-10 justify-center items-center bg-black bg-opacity-70"
                onClick={handleImageOverlayClick}
              >
                <div className="w-[80%] max-w-xl">
                  {renderMagnifiedCard(selectedImageCard)}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Game info */}
      <div className="mb-4 text-center">
        <p className="text-lg">
          Matched Pairs: <span className="font-bold">{matchedPairs}</span> /{" "}
          <span className="font-bold">{textCards.length}</span>
        </p>
      </div>

      {isAwaitingAdvance && (
        <div
          className="flex fixed inset-0 z-40 justify-end items-start bg-black bg-opacity-0 cursor-pointer"
          onClick={handleAdvanceClick}
        >
          <div
            className={`px-6 py-4 w-full text-center bg-red-50 shadow-xl transition-transform ${
              pendingMatchIsCorrect ? "bg-green-50" : "bg-red-50"
            }`}
          >
            <h3 className="mb-1 text-2xl font-bold text-blue-700">
              {pendingMatchIsCorrect ? "Nice Match!" : "Not Quite"}
            </h3>
            <p className="text-lg text-gray-700">Click anywhere to continue.</p>
          </div>
        </div>
      )}

      {/* Game complete screen */}
      {isGameComplete && (
        <div className="flex fixed inset-0 z-50 justify-center items-center bg-black bg-opacity-80">
          <div className="p-8 max-w-md text-center bg-white rounded-lg">
            <h2 className="mb-4 text-3xl font-bold text-green-600">
              Congratulations!
            </h2>
            <p className="mb-6 text-xl">You've matched all the pairs!</p>
            <button
              onClick={() => {
                // Reset game with the same set
                setSelectedTextCard(null);
                setSelectedImageCard(null);
                setMatchedPairs(0);
                setCards((prev) =>
                  prev.map((card) => ({
                    ...card,
                    isMatched: false,
                    isFlipped: false,
                  }))
                );

                // Reshuffle the cards
                setCards((prev) => prev.sort(() => Math.random() - 0.5));
              }}
              className="px-6 py-2 font-bold text-white bg-blue-600 rounded-lg shadow-md transition-colors hover:bg-blue-700"
            >
              Play Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
