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
  private bool leaving;

#if UNITY_WEBGL && !UNITY_EDITOR
  [DllImport("__Internal")]
  private static extern int HappyHonuUpdate(int score, int best, int started, int ended);
#endif

  private bool UpdateWebDisplay()
  {
#if UNITY_WEBGL && !UNITY_EDITOR
    return HappyHonuUpdate(playerScore, bestScore, HasStarted ? 1 : 0, runEnded ? 1 : 0) != 0;
#else
    return false;
#endif
  }

  public void SetPaused(int paused)
  {
    if (runEnded || leaving) return;
    Time.timeScale = paused == 1 ? 0f : 1f;
    AudioListener.pause = paused == 1;
  }

  public void SetMuted(int muted)
  {
    AudioListener.volume = muted == 1 ? 0f : 1f;
  }

  private void Awake()
  {
    bestScore = PlayerPrefs.GetInt(BestScoreKey, 0);
    bestScoreText.text = $"Best: {bestScore}";
    if (UpdateWebDisplay())
    {
      ScoreText.SetActive(false);
      bestScoreText.gameObject.SetActive(false);
      swimPrompt.SetActive(false);
    }
  }

  public void StartRun()
  {
    HasStarted = true;
    swimPrompt.SetActive(false);
    obstacleSpawner.enabled = true;
    UpdateWebDisplay();
  }

  [ContextMenu("Increase Score")]
  public void addScore(int scoreToAdd)
  {
    if (!HasStarted || runEnded)
      return;

    playerScore = playerScore + scoreToAdd;
    ScoreText.GetComponent<TMPro.TextMeshProUGUI>().text = playerScore.ToString();
    happyBellSFX.Play();
    UpdateWebDisplay();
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
    if (leaving) return;
    leaving = true;
    Time.timeScale = 1f;
    AudioListener.pause = false;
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
    UpdateWebDisplay();
  }

}
