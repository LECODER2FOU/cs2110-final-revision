import test from 'node:test';
import assert from 'node:assert/strict';
import {ticTacToeClick} from '../content.js';
import {sourceCode} from '../sources.js';

test('GUI excerpts show containment and pack before the EDT makes the frame visible', () => {
  const ctor = sourceCode['24/TicTacToeGraphical#constructor'].text;
  assert.match(ctor, /add\(grid\);[\s\S]*add\(turnLabel, BorderLayout\.NORTH\);[\s\S]*add\(resetButton, BorderLayout\.SOUTH\);[\s\S]*pack\(\);\s*\/\/[^\n]*\n}$/);
  assert.match(sourceCode['24/TicTacToeGraphical.java'].text, /invokeLater\(\(\) -> \{\s*TicTacToeGraphical game = new TicTacToeGraphical\(\);\s*game\.setVisible\(true\);/);
});

test('A non-final click requests painting before firing Turn; painting itself happens later', () => {
  const [register, click, listener, handler, turn, paint] = ticTacToeClick.map(([, description]) => description);
  assert.match(register, /addActionListener.*has not run/);
  assert.match(click, /TicTacToeCell.*source.*ActionEvent/);
  assert.match(listener, /actionPerformed\(e\)/);
  assert.match(handler, /processMove.*addSymbol.*requests repaint\(\)/);
  assert.match(turn, /grid fires "Turn".*getNewValue\(\)/);
  assert.match(paint, /handler returns.*paintComponent\(g\).*EDT/);

  assert.match(sourceCode['24/TicTacToeCell.java'].text, /repaint\(\);[\s\S]*paintComponent\(Graphics g\) \{\s*super\.paintComponent\(g\);[\s\S]*drawOval\([^)]+\);\s*}\s*}$/);
  assert.match(sourceCode['25/TicTacToeGrid.java'].text, /processMove\([^)]+\);[\s\S]*addSymbol\(player\);[\s\S]*else \{\s*firePropertyChange\("Turn", player, model\.currentPlayer\(\)\);/);
});
