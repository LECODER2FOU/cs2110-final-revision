export const sourceCode = {
  "22/Traversals.java": {
    "text": "public static <V extends Vertex<E>,E extends Edge<V>> void dfsTraverse(V src,\n        Consumer<V> preAction, Consumer<V> postAction) {\n    Set<V> discovered = new HashSet<>();\n    discovered.add(src);\n    dfsVisit(src, preAction, postAction, discovered);\n}\n\n/**\n * Traverses all *undiscovered* vertices reachable from `v` using a DFS, performing\n * `preAction.accept()` on each one as it is first visited and `postAction.accept()`\n * on each one as it is settled. `discovered` must contain labels of all discovered\n * vertices and will be added to as new vertices are discovered.\n */\nprivate static <V extends Vertex<E>,E extends Edge<V>> void dfsVisit(V v, Consumer<V>\n                preAction, Consumer<V> postAction, Set<V> discovered) {\n\n    preAction.accept(v); // start of v visit, perform preAction\n\n    for (E edge : v.outgoingEdges()) { // complete visit by \"discovering\" all neighbors\n        V neighbor = edge.head();\n        if (!discovered.contains(neighbor)) { // neighbor hasn't been discovered yet\n            discovered.add(neighbor); // discover it\n            dfsVisit(neighbor, preAction, postAction, discovered); // visit it\n        }\n    }\n\n    postAction.accept(v); // v is settled now, perform postAction\n}",
    "source": "https://www.cs.cornell.edu/courses/cs2110/2026fa/lectures/lec22/lec22.zip",
    "file": "lec22/src/cs2110/Traversals.java"
  },
  "22/BFS.java": {
    "text": "public static <V extends Vertex<E>,E extends Edge<V>> void bfsTraverse(V src,\n        Consumer<V> action) {\n\n    // Set of discovered vertices\n    Set<V> discovered = new HashSet<>();\n\n    // Queue of discovered vertices that have not yet been visited\n    Queue<V> frontier = new LinkedList<>();\n\n    discovered.add(src);\n    frontier.add(src);\n\n    while(!frontier.isEmpty()) {\n        V v = frontier.remove();\n\n        action.accept(v); // start of v visit, perform action\n\n        for (E edge : v.outgoingEdges()) { // enqueue unvisited neighbors\n            V neighbor = edge.head();\n            if (!discovered.contains(neighbor)) {\n                discovered.add(neighbor);\n                frontier.add(neighbor);\n            }\n        }\n    }\n}",
    "source": "https://www.cs.cornell.edu/courses/cs2110/2026fa/lectures/lec22/lec22.zip",
    "file": "lec22/src/cs2110/Traversals.java"
  },
  "23/DijkstraDemo.java": {
    "text": "public static <V extends Vertex<? extends WeightedEdge<V>>> Map<V, PathInfo<V>> dijkstra(V src) {\n\n    // Queue of discovered vertices that have not yet been visited\n    DemoDynamicPriorityQueue<V> frontier = new DemoDynamicPriorityQueue<>();\n\n    // Map associating PathInfo to all discovered vertices\n    Map<V, PathInfo<V>> discovered = new LinkedHashMap<>();\n\n    discovered.put(src, new PathInfo<>(0, null)); // s does not have a \"prev\" vertex\n    frontier.add(src, 0); // s has distance 0 from itself\n\n    while(!frontier.isEmpty()) {\n        V v = frontier.remove(); // v is frontier element that is closest to s\n\n        for (WeightedEdge<V> edge : v.outgoingEdges()) { // iterate over v's neighbors\n            V neighbor = edge.head();\n            double dist = discovered.get(v).distance() + edge.weight(); // neighbor's shortest-path distance via v\n            if (!discovered.containsKey(neighbor)) { // neighbor is first discovered\n                discovered.put(neighbor, new PathInfo<>(dist, v)); // add to discovered map\n                frontier.add(neighbor, dist); // add to frontier priority queue\n            } else if (discovered.get(neighbor).distance() > dist)  { // we found a shorter path to neighbor\n                discovered.put(neighbor, new PathInfo<>(dist, v)); // update discovered map\n                frontier.updatePriority(neighbor, dist); // update priority to reflect this new distance\n            }\n        }\n    }\n\n    return discovered;\n}",
    "source": "https://www.cs.cornell.edu/courses/cs2110/2026fa/lectures/lec23/lec23.zip",
    "file": "lec23/src/cs2110/DijkstraDemo.java"
  },
  "23/ReconstructPath.java": {
    "text": "public record PathInfo<V extends Vertex<?>>(double distance, V prev) {\n    @Override\n    public String toString() {\n        return \"{distance = \" + distance + \", prev = \" + (prev == null ? \"null\" : prev.label()) + \"}\";\n    }\n}\n\npublic static <V extends Vertex<?>> List<V> reconstructPath(Map<V,PathInfo<V>> info, V src, V dst) {\n    List<V> path = new LinkedList<>();\n    path.add(dst);\n    while (!path.getFirst().equals(src)) {\n        path.addFirst(info.get(path.getFirst()).prev());\n    }\n    return path;\n}",
    "source": "https://www.cs.cornell.edu/courses/cs2110/2026fa/lectures/lec23/lec23.zip",
    "file": "lec23/src/cs2110/DijkstraDemo.java"
  },
  "23/BFSDemo.java": {
    "text": "public static <V extends Vertex<E>,E extends Edge<V>> Map<V, PathInfo<V>> bfsPaths(V src) {\n\n    // Map associating PathInfo to all discovered vertices\n    Map<V, PathInfo<V>> discovered = new LinkedHashMap<>();\n\n    // Queue of discovered vertices that have not yet been visited\n    Queue<V> frontier = new LinkedList<>();\n\n    discovered.put(src, new PathInfo<>(0, null)); // s does not have a \"prev\" vertex\n    frontier.add(src);\n\n    while(!frontier.isEmpty()) {\n        V v = frontier.remove();\n\n        for (E edge : v.outgoingEdges()) { // enqueue unvisited neighbors\n            V neighbor = edge.head();\n            if (!discovered.containsKey(neighbor)) {\n                int level = discovered.get(v).level + 1;\n                discovered.put(neighbor, new PathInfo<>(level, v));\n                frontier.add(neighbor);\n            }\n        }\n    }\n\n    return discovered;\n}",
    "source": "https://www.cs.cornell.edu/courses/cs2110/2026fa/lectures/lec23/lec23.zip",
    "file": "lec23/src/cs2110/BFSDemo.java"
  },
  "24/TicTacToeGraphical#constructor": {
    "text": "public TicTacToeGraphical() {\n    setTitle(\"Tic-Tac-Toe\");\n    setDefaultCloseOperation(JFrame.DISPOSE_ON_CLOSE); // gentle way to close application\n    setResizable(false); // prevent resizing frame to make drawing code simpler\n\n    TicTacToeGrid grid = new TicTacToeGrid();\n    add(grid); // JFrame has default BorderLayout. This adds the grid to the center\n\n    // create and add a label for the player turn message to the top of the frame\n    JLabel turnLabel = new JLabel(\"It's your turn Player X. Select a cell to claim.\", SwingConstants.CENTER);\n    turnLabel.setFont(turnLabel.getFont().deriveFont(16.0f)); // increase font size\n    turnLabel.setBackground(Color.WHITE);\n    turnLabel.setOpaque(true);\n    turnLabel.setBorder(new EmptyBorder(10, 10, 10, 10)); // padding around text\n    add(turnLabel, BorderLayout.NORTH);\n\n    // create and add reset button to bottom of frame\n    JButton resetButton = new JButton(\"Reset\");\n    resetButton.setFont(resetButton.getFont().deriveFont(20.0f)); // increase font size\n    add(resetButton, BorderLayout.SOUTH);\n\n    pack(); // adjust size of frame based on its components\n}",
    "source": "https://www.cs.cornell.edu/courses/cs2110/2026fa/lectures/lec24/lec24.zip",
    "file": "lec24/src/cs2110/TicTacToeGraphical.java"
  },
  "24/TicTacToeGraphical.java": {
    "text": "public static void main(String[] args) {\n    // Creation of JFrame must occur on Event Dispatch Thread.\n    SwingUtilities.invokeLater(() -> {\n        TicTacToeGraphical game = new TicTacToeGraphical();\n        game.setVisible(true);\n    });\n}",
    "source": "https://www.cs.cornell.edu/courses/cs2110/2026fa/lectures/lec24/lec24.zip",
    "file": "lec24/src/cs2110/TicTacToeGraphical.java"
  },
  "24/TicTacToeCell.java": {
    "text": "public void addSymbol(char symbol) {\n    assert symbol == 'X' || symbol == 'O';\n    this.symbol = symbol;\n    repaint();\n    setEnabled(false); // can't select this cell again\n}\n\n@Override\npublic void paintComponent(Graphics g) {\n    super.paintComponent(g);\n\n    // background\n    g.setColor( switch (symbol) {\n        case 'X' -> new Color(255, 170, 170);\n        case 'O' -> new Color(160,255,170);\n        default -> Color.WHITE;\n    });\n    g.fillRect(0, 0, 120, 120);\n\n    // symbol\n    if (symbol == 'X') {\n        int[] xcoords = {10, 20, 60, 100, 110, 70, 110, 100, 60, 20, 10, 50, 10};\n        int[] ycoords = {20, 10, 50, 10, 20, 60, 100, 110, 70, 110, 100, 60, 20};\n        g.setColor(Color.RED);\n        g.fillPolygon(xcoords, ycoords, 12);\n        g.setColor(Color.BLACK);\n        g.drawPolyline(xcoords, ycoords, 13);\n    } else if (symbol == 'O') {\n        g.setColor(Color.GREEN);\n        g.fillOval(10, 10, 100, 100);\n        g.setColor(new Color(160,255,170));\n        g.fillOval(25, 25, 70, 70);\n        g.setColor(Color.BLACK);\n        g.drawOval(10, 10, 100, 100);\n        g.drawOval(25, 25, 70, 70);\n    }\n}",
    "source": "https://www.cs.cornell.edu/courses/cs2110/2026fa/lectures/lec24/lec24.zip",
    "file": "lec24/src/cs2110/TicTacToeCell.java"
  },
  "25/TicTacToeGraphical.java": {
    "text": "// When the reset button is clicked, the GameGrid should be reset.\nresetButton.addActionListener(e -> grid.reset());\n\n// When the current player changes, update the turn label.\n// The corresponding part of the model (currentPlayer) lives in the\n// TicTacToe class, but the part of the view (turnLabel) lives here. \n// We'll need a PropertyChangeListener to detect the change in the model.\ngrid.addPropertyChangeListener(\"Turn\",\n        e -> turnLabel.setText(\"It's your turn Player \" + e.getNewValue()\n                + \". Select a cell to claim.\"));",
    "source": "https://www.cs.cornell.edu/courses/cs2110/2026fa/lectures/lec25/lec25.zip",
    "file": "lec25/src/cs2110/TicTacToeGraphical.java"
  },
  "25/TicTacToeGrid.java": {
    "text": "private ActionListener cellAction(int i, int j) {\n    return e -> {\n        char player = model.currentPlayer();\n        model.processMove(i, j); // update model\n        buttons[i][j].addSymbol(player); // update view\n        if (model.gameOver()) {\n            JOptionPane.showMessageDialog(this, switch (model.winner()) {\n                case 'X', 'O' -> \"Congratulations Player \" + model.winner() + \"!\";\n                default -> \"Tie game. Please play again!\";\n            }, \"Game Over\", JOptionPane.PLAIN_MESSAGE);\n            reset();\n        } else {\n            firePropertyChange(\"Turn\", player, model.currentPlayer());\n        }\n    };\n}",
    "source": "https://www.cs.cornell.edu/courses/cs2110/2026fa/lectures/lec25/lec25.zip",
    "file": "lec25/src/cs2110/TicTacToeGrid.java"
  },
  "26/RaceConditionDemo.java": {
    "text": "public static void increment(int[] a) {\n    int v = a[0];\n    a[0] = v + 1;\n}",
    "source": "https://www.cs.cornell.edu/courses/cs2110/2026fa/lectures/lec26/lec26.zip",
    "file": "lec26/src/cs2110/RaceConditionDemo.java"
  },
  "26/TwoThreadsDemo.java": {
    "text": "public static void main(String[] args) {\n    System.out.println(\"Entering main() in \" + Thread.currentThread());\n\n    Thread other = new Thread(() -> sayHello(), \"other\");\n    other.run(); // this will cause the hello message to be printed from the main thread\n    other.start(); // this will cause the hello message to be printed from the other thread\n\n    System.out.println(\"Exiting main()\");\n}",
    "source": "https://www.cs.cornell.edu/courses/cs2110/2026fa/lectures/lec26/lec26.zip",
    "file": "lec26/src/cs2110/TwoThreadsDemo.java"
  },
  "26/SleepJoinDemo.java": {
    "text": "public static void countDown() {\n    for (int i=5; i>0; i--) {\n        System.out.println(i);\n        try {\n            Thread.sleep(1000);\n        } catch (InterruptedException e) {\n            // ignored\n        }\n    }\n}\n\npublic static void main(String[] args) throws InterruptedException {\n    System.out.println(\"Starting Countdown!\");\n\n    Thread other = new Thread(SleepJoinDemo::countDown);\n    other.start();\n    other.join(); // wait for the countdown to finish\n\n    System.out.println(\"Happy New Year!\");\n}",
    "source": "https://www.cs.cornell.edu/courses/cs2110/2026fa/lectures/lec26/lec26.zip",
    "file": "lec26/src/cs2110/SleepJoinDemo.java"
  },
  "27/KitchenSimulation.java": {
    "text": "synchronized (numClean) {\n    while (numClean.x == 0) {\n        numClean.wait();\n    }\n    System.out.printf(\"Chef %d grabs a clean pan and starts cooking.\\n\", id);\n    numClean.x--;\n    numClean.notifyAll();\n    System.out.printf(\"There are %d clean pans remaining.\\n\", numClean.x);\n}",
    "source": "https://www.cs.cornell.edu/courses/cs2110/2026fa/lectures/lec27/lec27.zip",
    "file": "lec27/src/cs2110/KitchenSimulation.java"
  }
};
