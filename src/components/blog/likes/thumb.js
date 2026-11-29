import React from "react";
import useAudio from "utils/useAudio";
import svgComponent from "utils/svgComponent";
import thumbSvg from "assets/svgs/thumb.svg";
import soundIncrement from "assets/sounds/increment.wav";
import soundIncrementFinal from "assets/sounds/incrementFinal.wav";
import styled from "@emotion/styled";
import { mediaQueries } from "../../../constants";

const svg = svgComponent(thumbSvg, "Thumb");

const SVG = styled(svg)`
  width: 100px;
  transition: transform 1s;
  transform: scale(1) rotate(5deg);
  :hover {
    cursor: pointer;
  }
  ${mediaQueries.tablet} {
    width: 200px;
  }
`;

const Thumb = ({ myLikes, fill, dispatch }) => {
  const [playIncrement] = useAudio(soundIncrement);
  const [playIncrementFinal] = useAudio(soundIncrementFinal);

  const handleClick = () => {
    if (myLikes < 8) {
      if (myLikes < 7) {
        playIncrement();
      } else {
        playIncrementFinal();
      }
      if (window.gtag) {
        window.gtag("event", "click", {
          event_category: "post_like",
          event_label: window.location.pathname,
        });
      }
      dispatch({ type: "increment" });
    }
  };

  const handleKeyDown = (e) => {
    const ENTER = 13;
    const SPACE = 32;

    if (e.keyCode === ENTER || e.keyCode === SPACE) {
      e.preventDefault();
      if (myLikes < 8) {
        if (myLikes < 7) {
          playIncrement();
        } else {
          playIncrementFinal();
        }
        if (window.gtag) {
          window.gtag("event", "keydown", {
            event_category: "post_like",
            event_label: window.location.pathname,
          });
        }
        dispatch({ type: "increment" });
      }
    }
  };

  return (
    <SVG
      style={{
        fill,
        transform: `scale(${1 + myLikes * 0.05}) rotate(${myLikes * -0.5}deg)`,
      }}
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    />
  );
};

export default Thumb;
