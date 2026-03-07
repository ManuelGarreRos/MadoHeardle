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
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;

  width: 100%;
  max-width: 100%;
  padding: 10px 16px;

  @media (max-width: 768px) {
    padding: 10px 12px;
  }
`;

export const Logo = styled.h1`
  color: ${({ theme }) => theme.text};
  font-family: "Bebas Neue", sans-serif;
  text-transform: uppercase;
  width: 100%;
  margin: 0;
  font-size: clamp(1rem, 3.2vw, 2.4rem);
  letter-spacing: 1.2px;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  text-shadow: 0 0 20px rgba(0, 194, 168, 0.25);
  -webkit-touch-callout: none;
  user-select: none;
`;

export const InfoButton = styled.button`
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);

  display: inline-flex;
  align-items: center;
  justify-content: center;

  padding: 0;
  border: none;
  background: transparent;
  color: ${({ theme }) => theme.text};

  cursor: pointer;

  &:hover {
    opacity: 0.85;
  }
`;
