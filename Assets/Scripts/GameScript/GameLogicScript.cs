using System.Collections;
using System.Collections.Generic;
using UnityEngine;
#if UNITY_WEBGL && !UNITY_EDITOR
using System.Runtime.InteropServices;
#endif
using UnityEngine.UI; //to refer to score Text variable
using UnityEngine.SceneManagement; //to refer to the restart button

public class GameLogicScript : MonoBehaviour
{
  public int playerScore;
  public GameObject ScoreText;
  public GameObject GameOverState;
  public AudioSource happyBellSFX;

  [SerializeField] private GameObject swimPrompt;
  [SerializeField] private ObstacleSpawnerScript obstacleSpawner;
  [SerializeField] private TMPro.TextMeshProUGUI bestScoreText;

  private const string BestScoreKey = "HappyHonu.BestScore";
  private int bestScore;

  public bool HasStarted { get; private set; }
  private bool runEnded;

  private void Awake()
  {
    bestScore = PlayerPrefs.GetInt(BestScoreKey, 0);
    bestScoreText.text = $"Best: {bestScore}";
  }

  public void StartRun()
  {
    HasStarted = true;
    swimPrompt.SetActive(false);
    obstacleSpawner.enabled = true;
  }

  [ContextMenu("Increase Score")]
  public void addScore(int scoreToAdd)
  {
    if (!HasStarted || runEnded)
      return;

    playerScore = playerScore + scoreToAdd;
    ScoreText.GetComponent<TMPro.TextMeshProUGUI>().text = playerScore.ToString();
    happyBellSFX.Play();
  }

  public void restartGame()
  {
    SceneManager.LoadScene(SceneManager.GetActiveScene().name);
  }

#if UNITY_WEBGL && !UNITY_EDITOR
  [DllImport("__Internal")]
  private static extern void HappyHonuShowOpeningScreen();
#endif

  public void returnToMainMenu()
  {
#if UNITY_WEBGL && !UNITY_EDITOR
    var loadMenu = SceneManager.LoadSceneAsync("StartScene");
    loadMenu.completed += _ => HappyHonuShowOpeningScreen();
#else
    SceneManager.LoadScene("StartScene");
#endif
  }

  public void gameOver()
  {
    if (runEnded)
      return;

    runEnded = true;
    obstacleSpawner.enabled = false;

    if (playerScore > bestScore)
    {
      bestScore = playerScore;
      bestScoreText.text = $"Best: {bestScore}";
      PlayerPrefs.SetInt(BestScoreKey, bestScore);
      PlayerPrefs.Save();
    }

    GameOverState.SetActive(true);
  }

}
