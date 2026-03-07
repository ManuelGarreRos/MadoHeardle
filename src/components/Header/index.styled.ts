import styled from "styled-components";

export const Container = styled.header`
  display: flex;
  align-items: center;
  justify-content: center;

  width: 100%;

  border-color: ${({ theme }) => theme.border};
  border-bottom-width: 1px;
  border-bottom-style: solid;

  margin-bottom: 6px;
  background: rgba(8, 12, 20, 0.72);
  backdrop-filter: blur(8px);
`;

export const Content = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  align-items: center;
  justify-content: space-between;

  width: min(92%, 780px);

  @media (max-width: 768px) {
    width: 95%;
  }

  max-width: 780px;
  padding: 10px 4px;

  svg {
    color: ${({ theme }) => theme.text};
  }

  svg:hover {
    cursor: pointer;
    opacity: 0.85;
  }

  a {
    color: ${({ theme }) => theme.text};
  }
`;

export const Logo = styled.h1`
  color: ${({ theme }) => theme.text};
  font-family: "Bebas Neue", sans-serif;
  text-transform: uppercase;
  width: max-content;
  margin: 0;
  font-size: clamp(1.8rem, 4vw, 2.5rem);
  letter-spacing: 1.2px;
  text-shadow: 0 0 20px rgba(0, 194, 168, 0.25);
  -webkit-touch-callout: none;
  user-select: none;
`;
