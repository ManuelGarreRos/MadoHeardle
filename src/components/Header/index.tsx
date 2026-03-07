import React from "react";

import * as Styled from "./index.styled";

interface Props {
  openInfoPopUp: () => void;
}

export function Header({ openInfoPopUp }: Props) {
  return (
    <Styled.Container>
      <Styled.Content>
        <Styled.Logo>MADO HEARDLE CHALLENGE - 아이돌 버전</Styled.Logo>
      </Styled.Content>
    </Styled.Container>
  );
}
